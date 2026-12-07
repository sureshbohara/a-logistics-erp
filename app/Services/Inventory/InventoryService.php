<?php

namespace App\Services\Inventory;

use App\Models\Inventory\{InventoryItem, InventoryTransaction};
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InventoryService
{
   
    public function recordTransaction(
        string $warehouseId,
        string $itemName,
        string $unit,
        float $quantity,
        string $type, 
        string $refType,
        ?string $refId,
        string $date,
        ?string $remarks = null,
        string $category = 'General', 
        float $minimumStock = 0,
        float $costPrice = 0.0  
    ): void {
        DB::transaction(function () use (
            $warehouseId, $itemName, $unit, $quantity, $type, 
            $refType, $refId, $date, $remarks, $category, $minimumStock, $costPrice
        ) {
            $tenantId = Auth::user()->tenant_id;
            
         
            $item = InventoryItem::firstOrCreate(
                [
                    'tenant_id' => $tenantId,
                    'warehouse_id' => $warehouseId,
                    'item_name' => $itemName,
                ],
                [
                    'unit' => $unit,
                    'category' => $category,    
                    'minimum_stock' => $minimumStock,
                    'cost_price' => $costPrice > 0 ? $costPrice : 0, 
                    'current_stock' => 0,
                    'created_by' => Auth::id(),
                ]
            );

          
            if ($type === 'in' || $type === 'adjustment') {
                $item->increment('current_stock', $quantity);
            } else {
                $item->decrement('current_stock', $quantity);
            }

      
            InventoryTransaction::create([
                'tenant_id' => $tenantId,
                'inventory_item_id' => $item->id,
                'warehouse_id' => $warehouseId,
                'transaction_type' => $type,
                'quantity' => $quantity,
                'reference_type' => $refType,
                'reference_id' => $refId,
                'transaction_date' => $date,
                'remarks' => $remarks,
                'created_by' => Auth::id(),
            ]);

          
        });
    }
}