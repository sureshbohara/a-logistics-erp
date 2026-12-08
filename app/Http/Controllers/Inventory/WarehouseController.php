<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\WarehouseRequest;
use App\Models\Inventory\Warehouse;
use App\Services\Inventory\WarehouseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WarehouseController extends Controller
{
    public function __construct(protected WarehouseService $service)
    {
    }

    public function index(Request $request){
        return Inertia::render('Inventory/Warehouses/Index', [
            'warehouses' => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'is_active']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(WarehouseRequest $request){
        try {
            $this->service->create($request->validated());

            return redirect()
                ->route('inventory.warehouses.index')
                ->with('success', 'Warehouse created successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', 'Failed to create warehouse: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function show(Warehouse $warehouse){
        $warehouse->load([
            'manager:id,username,email',
            'inventoryItems' => function ($query) {
                $query->where('is_active', true)
                    ->select(
                        'id',
                        'warehouse_id',
                        'item_name',
                        'item_code',
                        'current_stock',
                        'unit',
                        'cost_price'
                    );
            },
        ]);

        return Inertia::render('Inventory/Warehouses/Show', [
            'warehouse' => $warehouse,
        ]);
    }

    public function update(WarehouseRequest $request, Warehouse $warehouse){
        try {
            $this->service->update($warehouse, $request->validated());

            return redirect()
                ->route('inventory.warehouses.index')
                ->with('success', 'Warehouse updated successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', 'Failed to update warehouse: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(Warehouse $warehouse){
        try {
            $activeItemsCount = $warehouse->inventoryItems()
                ->where('is_active', true)
                ->count();

            if ($activeItemsCount > 0) {
                return back()->with(
                    'error',
                    'Cannot delete warehouse with existing inventory items.'
                );
            }

            $this->service->delete($warehouse);

            return redirect()
                ->route('inventory.warehouses.index')
                ->with('success', 'Warehouse deleted successfully.');
        } catch (\Exception $e) {
            return back()->with(
                'error',
                'Failed to delete warehouse: ' . $e->getMessage()
            );
        }
    }

    public function toggleStatus(Warehouse $warehouse){
        try {
            $warehouse->update([
                'is_active' => ! $warehouse->is_active,
                'updated_by' => auth()->id(),
            ]);

            return back()->with(
                'success',
                'Warehouse status updated successfully.'
            );
        } catch (\Exception $e) {
            return back()->with(
                'error',
                'Failed to update status: ' . $e->getMessage()
            );
        }
    }
}