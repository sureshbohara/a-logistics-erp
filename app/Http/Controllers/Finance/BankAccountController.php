<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BankAccountRequest;
use App\Models\Finance\BankAccount;
use App\Services\Finance\BankAccountService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BankAccountController extends Controller
{
    public function __construct(protected BankAccountService $service) {}

    public function index(Request $request){
        return Inertia::render('Finance/BankAccounts/Index', [
            'accounts' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Finance/BankAccounts/Form', [
            'bankAccount' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BankAccountRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('finance.bank-accounts.index')->with('success', 'Bank account created successfully.');
    }

    public function show(BankAccount $bankAccount){
        return Inertia::render('Finance/BankAccounts/Show', [
            'bankAccount' => $bankAccount->load(['bank', 'currency', 'branch', 'chartOfAccount']),
            'transactions' => $bankAccount->transactions()
                ->with('reference')
                ->latest('transaction_date')
                ->paginate(20),
        ]);
    }

    public function edit(BankAccount $bankAccount){
        return Inertia::render('Finance/BankAccounts/Form', [
            'bankAccount' => $bankAccount,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(BankAccountRequest $request, BankAccount $bankAccount){
        $this->service->update($bankAccount, $request->validated());
        return redirect()->route('finance.bank-accounts.index')->with('success', 'Bank account updated successfully.');
    }

    public function destroy(BankAccount $bankAccount){
        $this->service->delete($bankAccount);
        return back()->with('success', 'Bank account deleted successfully.');
    }

    public function updateStatus(Request $request, BankAccount $bankAccount){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($bankAccount, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated successfully.');
    }
}