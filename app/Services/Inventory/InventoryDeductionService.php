<?php
namespace App\Services\Inventory;

use App\Models\Inventory\{InventoryItem, InventoryTransaction};
use Illuminate\Support\Facades\Auth;

class InventoryDeductionService
{
    public function deductIfApplicable(array $preparedItem, $invoice): void
    {
        if ($preparedItem['item_type'] !== 'inventory' || empty($preparedItem['inventory_item_id'])) {
            return;
        }

        $invItem = InventoryItem::find($preparedItem['inventory_item_id']);
        if (!$invItem) return;

        $invItem->decrement('current_stock', $preparedItem['quantity']);
        
        InventoryTransaction::create([
            'tenant_id' => Auth::user()->tenant_id,
            'inventory_item_id' => $invItem->id,
            'warehouse_id' => $invItem->warehouse_id ?? null,
            'transaction_type' => 'out',
            'quantity' => $preparedItem['quantity'],
            'reference_type' => 'Invoice',
            'reference_id' => $invoice->id,
            'transaction_date' => $invoice->invoice_date ?? now(),
            'created_by' => Auth::id(),
        ]);
    }
}