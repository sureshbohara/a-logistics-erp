<?php

namespace App\Services\Reports;

use App\Models\Inventory\InventoryItem;
use App\Models\Inventory\Warehouse;
use Illuminate\Support\Facades\Auth;

class InventoryValuationService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $warehouseId = $filters['warehouse_id'] ?? null;
        $hideZeroStock = $filters['hide_zero_stock'] ?? false;

        $query = InventoryItem::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->with('warehouse:id,name')
            ->when($warehouseId, fn($q) => $q->where('warehouse_id', $warehouseId))
            ->when($hideZeroStock, fn($q) => $q->where('current_stock', '>', 0));

        $items = $query->get()->map(function ($item) {
            $totalValue = $item->current_stock * $item->cost_price;
            
            return [
                'id' => $item->id,
                'item_name' => $item->item_name,
                'item_code' => $item->item_code,
                'category' => $item->category ?? 'General',
                'warehouse' => $item->warehouse?->name ?? 'Unknown',
                'current_stock' => (float) $item->current_stock,
                'unit' => $item->unit,
                'cost_price' => (float) $item->cost_price,
                'total_value' => round($totalValue, 2),
                'is_low_stock' => $item->current_stock <= $item->minimum_stock,
            ];
        });

        $totalValue = $items->sum('total_value');
        $lowStockCount = $items->where('is_low_stock', true)->count();

        $warehouses = Warehouse::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->select('id', 'name')
            ->get()
            ->map(fn($w) => [
                'value' => (string) $w->id, 
                'label' => $w->name
            ]);

        return [
            'summary' => [
                'total_items' => $items->count(),
                'total_value' => round($totalValue, 2),
                'low_stock_items' => $lowStockCount,
            ],
            'items' => $items,
            'warehouses' => $warehouses,
        ];
    }
}