<?php

namespace App\Services\Inventory;

use App\Models\Inventory\StockTransfer;
use App\Models\Inventory\StockTransferItem;
use App\Models\Inventory\InventoryItem;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Warehouse;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class StockTransferService extends BaseService
{
    protected array $searchable = ['transfer_number'];
    protected array $filterable = ['status', 'from_warehouse_id', 'to_warehouse_id'];
    protected array $relations = [
        'fromWarehouse',
        'toWarehouse',
        'transferredByUser',
        'receivedByUser',
        'items.inventoryItem',
    ];

    protected function model(): string
    {
        return StockTransfer::class;
    }

   
    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['transfer_number'] = $data['transfer_number'] ?? $this->generateTransferNumber();
            $data['transferred_by'] = Auth::id();
            $data['created_by'] = Auth::id();
            $data['updated_by'] = Auth::id();

            $transfer = parent::create($data);

            foreach ($items as $item) {
                StockTransferItem::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'stock_transfer_id' => $transfer->id,
                    'inventory_item_id' => $item['inventory_item_id'],
                    'quantity' => $item['quantity'],
                    'received_quantity' => 0,
                    'remarks' => $item['remarks'] ?? null,
                    'created_by' => Auth::id(),
                    'updated_by' => Auth::id(),
                ]);
            }

  
            if ($transfer->status === 'in_transit') {
                $this->processInTransit($transfer);
            }

            return $transfer->load(
                'items.inventoryItem',
                'fromWarehouse',
                'toWarehouse',
                'transferredByUser'
            );
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;
            $items = $data['items'] ?? null;
            unset($data['items']);

            $data['updated_by'] = Auth::id();
            $model->update($data);


            if ($items !== null && in_array($model->status, ['draft', 'in_transit'])) {
   
                if ($previousStatus === 'in_transit') {
                    $this->reverseInTransit($model);
                }

                $model->items()->delete();

                foreach ($items as $item) {
                    StockTransferItem::create([
                        'tenant_id' => Auth::user()->tenant_id,
                        'stock_transfer_id' => $model->id,
                        'inventory_item_id' => $item['inventory_item_id'],
                        'quantity' => $item['quantity'],
                        'received_quantity' => 0,
                        'remarks' => $item['remarks'] ?? null,
                        'created_by' => Auth::id(),
                        'updated_by' => Auth::id(),
                    ]);
                }
            }

      
            if ($previousStatus !== 'in_transit' && $model->status === 'in_transit') {
                $this->processInTransit($model);
            }

 
            if ($previousStatus === 'in_transit' && in_array($model->status, ['draft', 'cancelled'])) {
                $this->reverseInTransit($model);
            }

            return $model->load(
                'items.inventoryItem',
                'fromWarehouse',
                'toWarehouse',
                'transferredByUser'
            );
        });
    }

 
    public function receive(StockTransfer $transfer): StockTransfer
    {
        return DB::transaction(function () use ($transfer) {
            if ($transfer->status !== 'in_transit') {
                throw new \Exception("Transfer must be in transit to receive. Current status: {$transfer->status}");
            }

            foreach ($transfer->items as $item) {
      
                $inventoryItem = InventoryItem::where('tenant_id', Auth::user()->tenant_id)
                    ->where('warehouse_id', $transfer->to_warehouse_id)
                    ->where('item_name', $item->inventoryItem->item_name)
                    ->first();

                if (!$inventoryItem) {
                    $inventoryItem = InventoryItem::create([
                        'tenant_id' => Auth::user()->tenant_id,
                        'warehouse_id' => $transfer->to_warehouse_id,
                        'item_name' => $item->inventoryItem->item_name,
                        'item_code' => $item->inventoryItem->item_code,
                        'category' => $item->inventoryItem->category,
                        'unit' => $item->inventoryItem->unit,
                        'current_stock' => 0,
                        'minimum_stock' => 0,
                        'cost_price' => $item->inventoryItem->cost_price,
                        'is_active' => true,
                        'created_by' => Auth::id(),
                        'updated_by' => Auth::id(),
                    ]);

                    Log::info("New inventory item created in destination warehouse", [
                        'item_id' => $inventoryItem->id,
                        'item_name' => $inventoryItem->item_name,
                        'warehouse_id' => $transfer->to_warehouse_id,
                    ]);
                }

    
                $inventoryItem->increment('current_stock', $item->quantity);
                $item->update(['received_quantity' => $item->quantity]);

     
                InventoryTransaction::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'inventory_item_id' => $inventoryItem->id,
                    'warehouse_id' => $transfer->to_warehouse_id,
                    'transaction_type' => 'in',
                    'quantity' => $item->quantity,
                    'reference_type' => StockTransfer::class,
                    'reference_id' => $transfer->id,
                    'transaction_date' => now()->toDateString(),
                    'remarks' => "Stock Transfer #{$transfer->transfer_number} - IN",
                    'created_by' => Auth::id(),
                ]);

                Log::info("Stock added to destination warehouse", [
                    'item_id' => $inventoryItem->id,
                    'quantity' => $item->quantity,
                    'warehouse_id' => $transfer->to_warehouse_id,
                ]);
            }

      
            $transfer->update([
                'status' => 'received',
                'received_by' => Auth::id(),
                'received_at' => now(),
                'updated_by' => Auth::id(),
            ]);

            Log::info("Stock transfer received successfully", [
                'transfer_id' => $transfer->id,
                'transfer_number' => $transfer->transfer_number,
            ]);

            return $transfer->fresh()->load(
                'items.inventoryItem',
                'fromWarehouse',
                'toWarehouse',
                'transferredByUser',
                'receivedByUser'
            );
        });
    }

    protected function processInTransit(StockTransfer $transfer): void
    {
        foreach ($transfer->items as $item) {
            $inventoryItem = $item->inventoryItem;

            if ($inventoryItem->current_stock < $item->quantity) {
                throw new \Exception(
                    "Insufficient stock for {$inventoryItem->item_name} in {$transfer->fromWarehouse->name}. " .
                    "Available: {$inventoryItem->current_stock}, Required: {$item->quantity}"
                );
            }


            $inventoryItem->decrement('current_stock', $item->quantity);


            InventoryTransaction::create([
                'tenant_id' => Auth::user()->tenant_id,
                'inventory_item_id' => $inventoryItem->id,
                'warehouse_id' => $transfer->from_warehouse_id,
                'transaction_type' => 'out',
                'quantity' => $item->quantity,
                'reference_type' => StockTransfer::class,
                'reference_id' => $transfer->id,
                'transaction_date' => $transfer->transfer_date,
                'remarks' => "Stock Transfer #{$transfer->transfer_number} - OUT",
                'created_by' => Auth::id(),
            ]);

            Log::info("Stock deducted from source warehouse", [
                'item_id' => $inventoryItem->id,
                'quantity' => $item->quantity,
                'warehouse_id' => $transfer->from_warehouse_id,
            ]);
        }
    }

 
    protected function reverseInTransit(StockTransfer $transfer): void
    {
        foreach ($transfer->items as $item) {
            $inventoryItem = $item->inventoryItem;

   
            $inventoryItem->increment('current_stock', $item->quantity);


            InventoryTransaction::create([
                'tenant_id' => Auth::user()->tenant_id,
                'inventory_item_id' => $inventoryItem->id,
                'warehouse_id' => $transfer->from_warehouse_id,
                'transaction_type' => 'in',
                'quantity' => $item->quantity,
                'reference_type' => StockTransfer::class,
                'reference_id' => $transfer->id,
                'transaction_date' => now()->toDateString(),
                'remarks' => "Reversal of Stock Transfer #{$transfer->transfer_number}",
                'created_by' => Auth::id(),
            ]);

            Log::info("Stock restored to source warehouse", [
                'item_id' => $inventoryItem->id,
                'quantity' => $item->quantity,
                'warehouse_id' => $transfer->from_warehouse_id,
            ]);
        }
    }

 
    protected function generateTransferNumber(): string
    {
        $tenantId = Auth::user()->tenant_id;
        $year = date('Y');
        $prefix = "ST-{$year}-";


        $lastTransfer = StockTransfer::withTrashed()
            ->where('tenant_id', $tenantId)
            ->where('transfer_number', 'like', "{$prefix}%")
            ->orderBy('transfer_number', 'desc')
            ->first();

        if ($lastTransfer) {
            $numberPart = Str::after($lastTransfer->transfer_number, $prefix);
            $lastNumber = (int) $numberPart;
            
            if ($lastNumber === 0) {
                $lastNumber = 1;
            }
            
            $nextNumber = $lastNumber + 1;
        } else {
            $nextNumber = 1;
        }

        $maxAttempts = 100;
        $attempts = 0;
        
        while ($attempts < $maxAttempts) {
            $newNumber = $prefix . str_pad($nextNumber, 4, '0', STR_PAD_LEFT);
            
            $exists = StockTransfer::withTrashed()
                ->where('tenant_id', $tenantId)
                ->where('transfer_number', $newNumber)
                ->exists();
            
            if (!$exists) {
                return $newNumber;
            }
            
            $nextNumber++;
            $attempts++;
        }
    
        return $prefix . date('mdHis');
    }

   
    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'warehouses' => Warehouse::where('tenant_id', $tenantId)
                ->where('is_active', true)
                ->select('id', 'name')
                ->orderBy('name')
                ->get()
                ->map(fn($w) => [
                    'value' => (string) $w->id,
                    'label' => $w->name,
                ])
                ->values(),
        ];
    }

  
    public function getInventoryItems(string $warehouseId): array
    {
        return InventoryItem::where('tenant_id', Auth::user()->tenant_id)
            ->where('warehouse_id', $warehouseId)
            ->where('is_active', true)
            ->where('current_stock', '>', 0)
            ->select('id', 'item_name', 'item_code', 'unit', 'current_stock')
            ->orderBy('item_name')
            ->get()
            ->map(fn($item) => [
                'value' => (string) $item->id,
                'label' => "{$item->item_name} (Stock: {$item->current_stock} {$item->unit})",
                'current_stock' => (float) $item->current_stock,
                'unit' => $item->unit,
            ])
            ->values()
            ->toArray();
    }
}