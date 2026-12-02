<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TransportationExpenseRequest;
use App\Models\Transport\TransportationExpense;
use App\Services\Transport\TransportationExpenseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransportationExpenseController extends Controller
{
    public function __construct(protected TransportationExpenseService $service) {}

  

    public function store(TransportationExpenseRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Expense created successfully.');
    }

    public function update(TransportationExpenseRequest $request, TransportationExpense $expense)
    {
        $this->service->update($expense, $request->validated());
        return back()->with('success', 'Expense updated successfully.');
    }

    public function destroy(TransportationExpense $expense)
    {
        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted successfully.');
    }

    public function approve(TransportationExpense $expense)
    {
        $this->service->approve($expense);
        return back()->with('success', 'Expense approved successfully.');
    }
}