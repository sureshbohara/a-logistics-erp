<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BankTransactionRequest;
use App\Models\Finance\BankTransaction;
use App\Services\Finance\BankTransactionService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BankTransactionController extends Controller
{
    public function __construct(protected BankTransactionService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/BankTransactions/Index', [
            'transactions' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BankTransactionRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Transaction created successfully.');
    }

    public function update(BankTransactionRequest $request, BankTransaction $transaction)
    {
        $this->service->update($transaction, $request->validated());
        return back()->with('success', 'Transaction updated successfully.');
    }

    public function destroy(BankTransaction $transaction)
    {
        $this->service->delete($transaction);
        return back()->with('success', 'Transaction deleted successfully.');
    }

    public function reconcile(BankTransaction $transaction)
    {
        $this->service->reconcile($transaction);
        return back()->with('success', 'Transaction reconciled successfully.');
    }
}