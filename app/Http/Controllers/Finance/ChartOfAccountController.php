<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\ChartOfAccountRequest;
use App\Models\Finance\ChartOfAccount;
use App\Services\Finance\ChartOfAccountService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChartOfAccountController extends Controller
{
    public function __construct(protected ChartOfAccountService $service) 
    {
    }

    public function index(Request $request)
    {
        return Inertia::render('Finance/ChartOfAccounts/Index', [
            'accounts' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ChartOfAccountRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Account created successfully.');
    }

    public function update(ChartOfAccountRequest $request, ChartOfAccount $chartOfAccount)
    {
        $this->service->update($chartOfAccount, $request->validated());
        return back()->with('success', 'Account updated successfully.');
    }

    public function destroy(ChartOfAccount $chartOfAccount)
    {
        $this->service->delete($chartOfAccount);
        return back()->with('success', 'Account deleted successfully.');
    }

    public function updateStatus(Request $request, ChartOfAccount $chartOfAccount)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($chartOfAccount, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated successfully.');
    }
}