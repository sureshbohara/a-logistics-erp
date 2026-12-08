<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StockTransferRequest;
use App\Models\Inventory\StockTransfer;
use App\Services\Inventory\StockTransferService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StockTransferController extends Controller
{
    public function __construct(protected StockTransferService $service)
    {
    }

    public function index(Request $request){
        return Inertia::render('Inventory/StockTransfers/Index', [
            'stockTransfers' => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'status', 'from_warehouse_id']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(StockTransferRequest $request){
        try {
            $this->service->create($request->validated());
            return redirect()
                ->route('inventory.stock-transfers.index')
                ->with('success', 'Stock Transfer created successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    public function show(StockTransfer $stockTransfer){
        $stockTransfer->load([
            'fromWarehouse',
            'toWarehouse',
            'transferredByUser',
            'receivedByUser',
            'items.inventoryItem',
        ]);

        return Inertia::render('Inventory/StockTransfers/Show', [
            'stockTransfer' => $stockTransfer,
        ]);
    }

    public function update(StockTransferRequest $request, StockTransfer $stockTransfer){
        try {
            $this->service->update($stockTransfer, $request->validated());
            return redirect()
                ->route('inventory.stock-transfers.index')
                ->with('success', 'Stock Transfer updated successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(StockTransfer $stockTransfer){
        try {
            $this->service->delete($stockTransfer);
            return redirect()
                ->route('inventory.stock-transfers.index')
                ->with('success', 'Stock Transfer deleted successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function receive(StockTransfer $stockTransfer){
        try {
            $this->service->receive($stockTransfer);
            return redirect()
                ->route('inventory.stock-transfers.show', $stockTransfer->id)
                ->with('success', 'Stock received successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function getInventoryItems(Request $request, string $warehouseId){
        return response()->json($this->service->getInventoryItems($warehouseId));
    }
}