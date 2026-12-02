<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BankReconciliationRequest;
use App\Models\Finance\BankReconciliation;
use App\Services\Finance\BankReconciliationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BankReconciliationController extends Controller
{
    public function __construct(protected BankReconciliationService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/BankReconciliations/Index', [
            'reconciliations' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BankReconciliationRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Reconciliation created successfully.');
    }

    public function update(BankReconciliationRequest $request, BankReconciliation $reconciliation)
    {
        $this->service->update($reconciliation, $request->validated());
        return back()->with('success', 'Reconciliation updated successfully.');
    }

    public function destroy(BankReconciliation $reconciliation)
    {
        $this->service->delete($reconciliation);
        return back()->with('success', 'Reconciliation deleted successfully.');
    }

    public function complete(BankReconciliation $reconciliation)
    {
        $this->service->complete($reconciliation);
        return back()->with('success', 'Reconciliation completed successfully.');
    }
}