<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BankRequest;
use App\Models\Finance\Bank;
use App\Services\Finance\BankService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BankController extends Controller
{
    public function __construct(protected BankService $service) {}

    public function index(Request $request){
        return Inertia::render('Finance/Banks/Index', [
            'banks' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BankRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Bank created successfully.');
    }

    public function update(BankRequest $request, Bank $bank){
        $this->service->update($bank, $request->validated());
        return back()->with('success', 'Bank updated successfully.');
    }

    public function destroy(Bank $bank){
        $this->service->delete($bank);
        return back()->with('success', 'Bank deleted successfully.');
    }

    public function updateStatus(Request $request, Bank $bank){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($bank, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated successfully.');
    }
}