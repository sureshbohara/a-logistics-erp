<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\MaterialIssueRequest;
use App\Models\Inventory\MaterialIssue;
use App\Services\Inventory\MaterialIssueService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MaterialIssueController extends Controller
{
    public function __construct(protected MaterialIssueService $service)
    {
    }

    public function index(Request $request){
        return Inertia::render('Inventory/MaterialIssues/Index', [
            'materialIssues' => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'status', 'warehouse_id']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(MaterialIssueRequest $request){
        try {
            $this->service->create($request->validated());
            return redirect()
                ->route('inventory.material-issues.index')
                ->with('success', 'Material Issue created successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    public function show(MaterialIssue $materialIssue){
        $materialIssue->load([
            'warehouse',
            'job',
            'issuedByUser',
            'receivedByUser',
            'items.inventoryItem',
        ]);

        return Inertia::render('Inventory/MaterialIssues/Show', [
            'materialIssue' => $materialIssue,
        ]);
    }

    public function update(MaterialIssueRequest $request, MaterialIssue $materialIssue){
        try {
            $this->service->update($materialIssue, $request->validated());
            return redirect()
                ->route('inventory.material-issues.index')
                ->with('success', 'Material Issue updated successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(MaterialIssue $materialIssue){
        try {
            if ($materialIssue->status === 'issued') {
                $this->service->update($materialIssue, ['status' => 'cancelled']);
            }
            $this->service->delete($materialIssue);
            return redirect()
                ->route('inventory.material-issues.index')
                ->with('success', 'Material Issue deleted successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function getInventoryItems(Request $request, string $warehouseId){
        return response()->json($this->service->getInventoryItems($warehouseId));
    }
}