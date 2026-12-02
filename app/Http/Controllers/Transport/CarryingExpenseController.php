<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\CarryingExpenseRequest;
use App\Models\Transport\{CarryingOperation, CarryingExpense};
use App\Services\Transport\CarryingExpenseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CarryingExpenseController extends Controller
{
    public function __construct(protected CarryingExpenseService $service) {}

    public function store(CarryingExpenseRequest $request, CarryingOperation $carrying){
        $data = $request->validated();
        $data['carrying_operation_id'] = $carrying->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        if ($request->hasFile('receipt_file')) {
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['receipt_file_key'] = $file->storeAs(
                "tenants/{$tenantId}/carrying/{$carrying->id}/expenses",
                $fileName,
                'public'
            );
        }

        $this->service->create($data);
        return back()->with('success', 'Expense added successfully.');
    }

    public function update(CarryingExpenseRequest $request, CarryingOperation $carrying, CarryingExpense $expense){
        abort_if($expense->carrying_operation_id !== $carrying->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        if ($request->hasFile('receipt_file')) {
            if ($expense->receipt_file_key) {
                Storage::disk('public')->delete($expense->receipt_file_key);
            }
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['receipt_file_key'] = $file->storeAs(
                "tenants/{$tenantId}/carrying/{$carrying->id}/expenses",
                $fileName,
                'public'
            );
        }

        $this->service->update($expense, $data);
        return back()->with('success', 'Expense updated successfully.');
    }

    public function destroy(CarryingOperation $carrying, CarryingExpense $expense){
        abort_if($expense->carrying_operation_id !== $carrying->id, 403, 'Unauthorized action.');
        if ($expense->receipt_file_key) {
            Storage::disk('public')->delete($expense->receipt_file_key);
        }
        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted successfully.');
    }
    
}