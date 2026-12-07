<?php

namespace App\Http\Controllers\Procurement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Procurement\ProcurementExpenseRequest;
use App\Models\Procurement\ProcurementExpense;
use App\Services\Procurement\ProcurementExpenseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProcurementExpenseController extends Controller
{
    public function __construct(protected ProcurementExpenseService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Procurement/Expenses/Index', [
            'expenses' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'supplier_id', 'job_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Procurement/Expenses/Form', [
            'expense' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ProcurementExpenseRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('procurement.expenses.index')->with('success', 'Procurement expense created successfully.');
    }

    public function show(ProcurementExpense $expense)
    {
        return Inertia::render('Procurement/Expenses/Show', [
            'expense' => $expense->load(['supplier', 'job', 'purchaseOrder', 'currency', 'approvedBy']),
        ]);
    }

    public function edit(ProcurementExpense $expense)
    {
        return Inertia::render('Procurement/Expenses/Form', [
            'expense' => $expense,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(ProcurementExpenseRequest $request, ProcurementExpense $expense)
    {
        $this->service->update($expense, $request->validated());
        return redirect()->route('procurement.expenses.index')->with('success', 'Procurement expense updated successfully.');
    }

    public function destroy(ProcurementExpense $expense)
    {
        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted successfully.');
    }

    public function approve(ProcurementExpense $expense)
    {
        try {
            $this->service->approve($expense);
            return back()->with('success', 'Expense approved and Journal Entry created successfully.');
        } catch (\Exception $e) {
            return back()->with('error', 'Failed to approve: ' . $e->getMessage());
        }
    }
}