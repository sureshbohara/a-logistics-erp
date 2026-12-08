<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\InventoryAdjustmentRequest;
use App\Models\Inventory\{InventoryItem, Warehouse, InventoryTransaction};
use App\Services\Inventory\InventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class InventoryController extends Controller
{
    public function __construct(protected InventoryService $inventoryService) 
    {
    }

    public function index(Request $request){
        $tenantId = Auth::user()->tenant_id;
        $query = InventoryItem::with('warehouse')
            ->where('tenant_id', $tenantId)
            ->where('is_active', true);

        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('item_name', 'like', '%' . $request->search . '%')
                  ->orWhere('item_code', 'like', '%' . $request->search . '%')
                  ->orWhere('category', 'like', '%' . $request->search . '%');
            });
        }

        $items = $query->orderBy('item_name')->paginate(20);
        
        $allItems = InventoryItem::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->select('id', 'item_name', 'unit', 'category', 'warehouse_id')
            ->orderBy('item_name')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'item_name' => $item->item_name,
                    'unit' => $item->unit,
                    'category' => $item->category,
                    'warehouse_id' => (string) $item->warehouse_id,
                ];
            })
            ->values();
            
        $warehouses = Warehouse::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->select('id', 'name')
            ->get()
            ->map(function ($w) {
                return [
                    'value' => (string) $w->id, 
                    'label' => $w->name
                ];
            })
            ->values();

        return inertia('Inventory/Index', [
            'items' => $items,
            'allItems' => $allItems,    
            'warehouses' => $warehouses,
            'filters' => $request->only('search'),
        ]);
    }

    public function adjustStock(InventoryAdjustmentRequest $request){
        $this->inventoryService->recordTransaction(
            warehouseId: $request->warehouse_id,
            itemName: $request->item_name,
            unit: $request->unit,
            quantity: (float) $request->quantity,
            type: $request->type,
            refType: 'manual_adjustment',
            refId: null,
            date: $request->transaction_date,
            remarks: $request->remarks,
            category: $request->category ?? 'General',
            minimumStock: (float) ($request->minimum_stock ?? 0)
        );
        
        return back()->with('success', 'Stock adjusted successfully.');
    }

    public function getTransactions($itemId){
        $transactions = InventoryTransaction::where('inventory_item_id', $itemId)
            ->with('createdBy')
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($t) {
                $creatorName = 'System';
                
                if ($t->createdBy) {
                    $firstName = $t->createdBy->first_name ?? '';
                    $lastName = $t->createdBy->last_name ?? '';
                    $fullName = trim($firstName . ' ' . $lastName);
                    
                    $creatorName = $fullName ?: ($t->createdBy->email ?? 'Unknown');
                }

                return [
                    'id' => $t->id,
                    'transaction_type' => $t->transaction_type,
                    'quantity' => $t->quantity,
                    'reference_type' => $t->reference_type,
                    'reference_id' => $t->reference_id,
                    'transaction_date' => $t->transaction_date,
                    'remarks' => $t->remarks,
                    'created_by_name' => $creatorName,
                ];
            });

        return response()->json($transactions);
    }
}