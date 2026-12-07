<?php

namespace App\Services\Procurement;

use App\Models\Procurement\{GoodsReceipt, PurchaseOrder, GoodsReceiptItem};
use App\Models\Organization\Branch;
use App\Models\Jobs\JobCost;
use App\Services\BaseService;
use App\Services\Inventory\InventoryService;
use App\Services\Procurement\Concerns\CreatesGoodsReceiptJournalEntry;
use Illuminate\Support\Facades\{Auth, DB};

class GoodsReceiptService extends BaseService
{
    use CreatesGoodsReceiptJournalEntry; 

    public function __construct(protected InventoryService $inventoryService) {}

    protected array $searchable = ['receipt_number'];
    protected array $filterable = ['status', 'purchase_order_id', 'branch_id'];
    protected array $relations  = ['purchaseOrder.supplier', 'branch', 'receivedBy', 'items.purchaseOrderItem'];

    protected function model(): string { return GoodsReceipt::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['receipt_number'] = $data['receipt_number'] ?? (new GoodsReceipt())->generateNumber('receipt_number');
            $data['received_by'] = Auth::id();
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            $data['updated_by'] = Auth::id();

            $gr = parent::create($data);

            foreach ($items as $item) {
                $item['tenant_id'] = Auth::user()->tenant_id;
                $item['created_by'] = Auth::id();
                $item['updated_by'] = Auth::id();
                $gr->items()->create($item);
            }

            $this->updatePOReceivedQuantity($gr);
            $this->updatePOStatus($gr->purchaseOrder);

            return $gr->load('items.purchaseOrderItem', 'purchaseOrder.supplier', 'branch', 'receivedBy');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['updated_by'] = Auth::id();
            $this->resetPOReceivedQuantity($model);

            $model->update($data);
            $model->items()->delete();

            foreach ($items as $item) {
                $item['tenant_id'] = Auth::user()->tenant_id;
                $item['updated_by'] = Auth::id();
                $model->items()->create($item);
            }

            $this->updatePOReceivedQuantity($model);
            $this->updatePOStatus($model->purchaseOrder);

            return $model->load('items.purchaseOrderItem', 'purchaseOrder.supplier', 'branch', 'receivedBy');
        });
    }

    public function confirm(GoodsReceipt $gr): GoodsReceipt
    {
        $gr->load('items.purchaseOrderItem', 'purchaseOrder', 'purchaseOrder.branch');
        
        return DB::transaction(function () use ($gr) {
            $gr->update(['status' => 'confirmed', 'updated_by' => Auth::id()]);
            
            // 1. Robust Warehouse Selection
            $warehouse = $this->resolveWarehouse($gr);

            $totalGrValue = 0;

            // 2. Inventory Stock IN
            foreach ($gr->items as $grItem) {
                $poItem = $grItem->purchaseOrderItem;
                $qtyToStock = (float) ($grItem->accepted_quantity ?: $grItem->received_quantity);
                
                if ($poItem && $qtyToStock > 0) {
                    $this->inventoryService->recordTransaction(
                        warehouseId: $warehouse->id,
                        itemName: $poItem->item_name,
                        unit: $poItem->unit,
                        quantity: $qtyToStock, 
                        type: 'in',
                        refType: 'goods_receipt',
                        refId: (string) $gr->id,
                        date: $gr->receipt_date,
                        remarks: "GR: {$gr->receipt_number} - PO: {$gr->purchaseOrder->po_number}",
                        category: 'Procurement',
                        minimumStock: 0,
                        costPrice: (float) $poItem->unit_price 
                    );

                    $totalGrValue += ($qtyToStock * $poItem->unit_price);
                }
            }

         
            if ($totalGrValue > 0) {
                $this->createCostJournal($gr, $totalGrValue);
            }

            // 4. Auto Job Cost Tracking
            if (!empty($gr->purchaseOrder->job_id) && $totalGrValue > 0) {
                JobCost::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'job_id' => $gr->purchaseOrder->job_id,
                    'cost_category' => 'Material / Goods Received',
                    'source_module' => 'Goods Receipt',
                    'source_record_id' => $gr->id,
                    'source_record_type' => GoodsReceipt::class,
                    'description' => "GR: {$gr->receipt_number} for PO: {$gr->purchaseOrder->po_number}",
                    'amount' => $totalGrValue,
                    'currency_id' => $gr->purchaseOrder->currency_id,
                    'exchange_rate' => $gr->purchaseOrder->exchange_rate ?? 1,
                    'base_amount' => $totalGrValue * ($gr->purchaseOrder->exchange_rate ?? 1),
                    'transaction_date' => $gr->receipt_date,
                    'status' => 'posted',
                    'created_by' => Auth::id(),
                ]);
            }

            $this->updatePOReceivedQuantity($gr);
            $this->updatePOStatus($gr->purchaseOrder);
            
            return $gr->fresh(['items.purchaseOrderItem', 'purchaseOrder.supplier', 'branch', 'receivedBy']);
        });
    }

 
    protected function createCostJournal(GoodsReceipt $gr, float $totalValue): void
    {
        $this->createGoodsReceiptJournalEntry(
            reference: $gr,
            entryType: 'goods_receipt_confirmation',
            linesConfig: [
                [
                    'account_key' => 'inventory_asset', 
                    'debit'       => $totalValue,
                    'credit'      => 0,
                    'description' => "Inventory IN - GR: {$gr->receipt_number}",
                ],
                [
                    'account_key' => 'payable', 
                    'debit'       => 0,
                    'credit'      => $totalValue,
                    'description' => "GR/IR Clearing - PO: {$gr->purchaseOrder->po_number}",
                ],
            ],
            meta: [
                'entry_date'    => $gr->receipt_date,
                'currency_id'   => $gr->purchaseOrder->currency_id,
                'exchange_rate' => $gr->purchaseOrder->exchange_rate ?? 1,
                'branch_id'     => $gr->purchaseOrder->branch_id,
                'description'   => "Goods Receipt confirmed: {$gr->receipt_number} — PO #{$gr->purchaseOrder->po_number}",
            ]
        );
    }

   
    public function cancel(GoodsReceipt $gr): GoodsReceipt
    {
        return DB::transaction(function () use ($gr) {
            if ($gr->status === 'cancelled') {
                throw new \Exception("Goods Receipt is already cancelled.");
            }

 
            $this->reverseGoodsReceiptJournalEntry($gr, 'goods_receipt_confirmation');

            $warehouse = $this->resolveWarehouse($gr);

            foreach ($gr->items as $grItem) {
                $poItem = $grItem->purchaseOrderItem;
                $qtyToReverse = (float) ($grItem->accepted_quantity ?: $grItem->received_quantity);
                
                if ($poItem && $qtyToReverse > 0 && $warehouse) {
                    $this->inventoryService->recordTransaction(
                        warehouseId: $warehouse->id,
                        itemName: $poItem->item_name,
                        unit: $poItem->unit,
                        quantity: $qtyToReverse, 
                        type: 'out', 
                        refType: 'goods_receipt_cancelled',
                        refId: (string) $gr->id,
                        date: now()->toDateString(),
                        remarks: "CANCELLED GR: {$gr->receipt_number}",
                        category: 'Procurement',
                        costPrice: (float) $poItem->unit_price
                    );
                }
            }

            JobCost::where('source_record_type', GoodsReceipt::class)
                ->where('source_record_id', $gr->id)
                ->delete();

            $gr->update(['status' => 'cancelled', 'updated_by' => Auth::id()]);
            $this->resetPOReceivedQuantity($gr);
            $this->updatePOStatus($gr->purchaseOrder);

            return $gr->fresh();
        });
    }

  
    protected function resolveWarehouse(GoodsReceipt $gr): \App\Models\Inventory\Warehouse
    {
        $warehouse = null;

        if ($gr->warehouse_id) {
            $warehouse = \App\Models\Inventory\Warehouse::where('id', $gr->warehouse_id)
                ->where('tenant_id', $gr->tenant_id)
                ->where('is_active', true)
                ->first();
        }

        if (!$warehouse && $gr->purchaseOrder->branch_id) {
            $warehouse = \App\Models\Inventory\Warehouse::where('branch_id', $gr->purchaseOrder->branch_id)
                ->where('tenant_id', $gr->tenant_id)
                ->where('is_active', true)
                ->first();
        }

        if (!$warehouse) {
            $warehouse = \App\Models\Inventory\Warehouse::where('tenant_id', $gr->tenant_id)
                ->where('is_active', true)
                ->first();
        }

        if (!$warehouse) {
            throw new \Exception("No active warehouse found. Please create an active warehouse in Inventory settings.");
        }

        return $warehouse;
    }

    private function updatePOReceivedQuantity(GoodsReceipt $gr): void
    {
        foreach ($gr->items as $grItem) {
            $poItem = $grItem->purchaseOrderItem;
            if ($poItem) {
                $totalReceived = GoodsReceiptItem::where('purchase_order_item_id', $poItem->id)
                    ->whereHas('goodsReceipt', fn($q) => $q->where('status', '!=', 'cancelled'))
                    ->sum('received_quantity');
                $poItem->update(['received_quantity' => $totalReceived]);
            }
        }
    }

    private function resetPOReceivedQuantity(GoodsReceipt $gr): void
    {
        foreach ($gr->items as $grItem) {
            $poItem = $grItem->purchaseOrderItem;
            if ($poItem) {
                $totalReceived = GoodsReceiptItem::where('purchase_order_item_id', $poItem->id)
                    ->where('goods_receipt_id', '!=', $gr->id)
                    ->whereHas('goodsReceipt', fn($q) => $q->where('status', '!=', 'cancelled'))
                    ->sum('received_quantity');
                $poItem->update(['received_quantity' => $totalReceived]);
            }
        }
    }

    private function updatePOStatus(PurchaseOrder $po): void
    {
        $allItemsReceived = $po->items->every(fn($item) => $item->received_quantity >= $item->quantity);
        $someItemsReceived = $po->items->some(fn($item) => $item->received_quantity > 0);

        if ($allItemsReceived && $po->status !== 'received') {
            $po->update(['status' => 'received']);
        } elseif ($someItemsReceived && $po->status === 'sent') {
            $po->update(['status' => 'partial_received']);
        }
    }

    public function getDropdownData(): array
    {
        return [
            'purchaseOrders' => PurchaseOrder::whereIn('status', ['approved', 'sent', 'partial_received'])
                ->with('supplier')
                ->get()
                ->map(fn($po) => [
                    'value' => (string)$po->id,
                    'label' => "{$po->po_number} - {$po->supplier?->company_name}"
                ])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
        ];
    }
}