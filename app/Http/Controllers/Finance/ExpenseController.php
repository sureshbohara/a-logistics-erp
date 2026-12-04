<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\ExpenseRequest;
use App\Models\Finance\Expense;
use App\Services\Finance\ExpenseService;
use App\Services\Approval\ApprovalService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExpenseController extends Controller
{
    

    public function __construct(protected ExpenseService $service, protected ApprovalService $approvalService) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/Expenses/Index', [
            'expenses' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'employee_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Finance/Expenses/Form', [
            'expense' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ExpenseRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('finance.expenses.index')->with('success', 'Expense created successfully.');
    }

    public function show(Expense $expense)
    {
        return Inertia::render('Finance/Expenses/Show', [
            'expense' => $expense->load(['items', 'employee', 'category', 'currency', 'job','department']),
        ]);
    }

    public function edit(Expense $expense)
    {
        return Inertia::render('Finance/Expenses/Form', [
            'expense' => $expense->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }


    public function update(ExpenseRequest $request, Expense $expense){
        $oldStatus = $expense->status;
        $newStatus = $request->status;
        $this->service->update($expense, $request->validated());
        if ($oldStatus !== 'submitted' && $newStatus === 'submitted') {
            try {
                $this->approvalService->createRequest(
                    'Expense',
                    $expense->id,
                    $request->description ?? 'Expense approval request'
                );
            } catch (\Exception $e) {
                return back()->with('error', 'Expense updated, but Approval failed: ' . $e->getMessage());
            }
        }
        return redirect()->route('finance.expenses.index')
            ->with('success', 'Expense updated successfully.');
    }


    public function destroy(Expense $expense)
    {
        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted successfully.');
    }

    public function approve(Expense $expense)
    {
        $this->service->approve($expense);
        return back()->with('success', 'Expense approved successfully.');
    }
}