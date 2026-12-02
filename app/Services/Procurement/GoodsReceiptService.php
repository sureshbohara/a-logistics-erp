<?php

namespace App\Services\Procurement;

use App\Models\Procurement\{GoodsReceipt, PurchaseOrder};
use App\Models\Organization\Branch;
use App\Services\BaseService;
use App\Services\Inventory\InventoryService;
use Illuminate\Support\Facades\{Auth, DB};

class GoodsReceiptService extends BaseService
{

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
        $gr->load('items.purchaseOrderItem', 'purchaseOrder');
        return DB::transaction(function () use ($gr) {
            $gr->update(['status' => 'confirmed', 'updated_by' => Auth::id()]);
            $defaultWarehouse = \App\Models\Inventory\Warehouse::where('tenant_id', $gr->tenant_id)
                ->where('is_active', true)
                ->first();

            if (!$defaultWarehouse) {
                throw new \Exception("No active warehouse found for this tenant. Please seed or create a warehouse first.");
            }

            foreach ($gr->items as $grItem) {
                $poItem = $grItem->purchaseOrderItem;
                $qtyToStock = (float) ($grItem->accepted_quantity ?: $grItem->received_quantity);
                if ($poItem && $qtyToStock > 0) {
                    $this->inventoryService->recordTransaction(
                        warehouseId: $defaultWarehouse->id,
                        itemName: $poItem->item_name,
                        unit: $poItem->unit,
                        quantity: $qtyToStock, 
                        type: 'in',
                        refType: 'goods_receipt',
                        refId: (string) $gr->id,
                        date: $gr->receipt_date,
                        remarks: "GR: {$gr->receipt_number} - PO: {$gr->purchaseOrder->po_number}",
                        category: 'Procurement',
                        minimumStock: 0
                    );
                }
            }
            $this->updatePOReceivedQuantity($gr);
            $this->updatePOStatus($gr->purchaseOrder);
            return $gr->fresh(['items.purchaseOrderItem', 'purchaseOrder.supplier', 'branch', 'receivedBy']);
        });
    }
    

    private function updatePOReceivedQuantity(GoodsReceipt $gr): void
    {
        foreach ($gr->items as $grItem) {
            $poItem = $grItem->purchaseOrderItem;
            if ($poItem) {
                $totalReceived = \App\Models\Procurement\GoodsReceiptItem::where('purchase_order_item_id', $poItem->id)
                    ->whereHas('goodsReceipt', function($q) {
                        $q->where('status', '!=', 'cancelled');
                    })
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
                $totalReceived = \App\Models\Procurement\GoodsReceiptItem::where('purchase_order_item_id', $poItem->id)
                    ->where('goods_receipt_id', '!=', $gr->id)
                    ->whereHas('goodsReceipt', function($q) {
                        $q->where('status', '!=', 'cancelled');
                    })
                    ->sum('received_quantity');
                
                $poItem->update(['received_quantity' => $totalReceived]);
            }
        }
    }

    private function updatePOStatus(PurchaseOrder $po): void
    {
        $allItemsReceived = $po->items->every(function($item) {
            return $item->received_quantity >= $item->quantity;
        });

        $someItemsReceived = $po->items->some(function($item) {
            return $item->received_quantity > 0;
        });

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