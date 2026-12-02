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
            'filters'  => $request->only('search', 'status', 'supplier_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ProcurementExpenseRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Expense created.');
    }

    public function update(ProcurementExpenseRequest $request, ProcurementExpense $expense)
    {
        $this->service->update($expense, $request->validated());
        return back()->with('success', 'Expense updated.');
    }

    public function destroy(ProcurementExpense $expense)
    {
        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted.');
    }

    public function approve(ProcurementExpense $expense)
    {
        $this->service->approve($expense);
        return back()->with('success', 'Expense approved.');
    }
}