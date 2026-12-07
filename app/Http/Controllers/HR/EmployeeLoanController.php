<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\EmployeeLoanRequest;
use App\Models\HR\EmployeeLoan;
use App\Models\HR\EmployeeLoanInstallment;
use App\Services\HR\EmployeeLoanService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeLoanController extends Controller
{
    public function __construct(protected EmployeeLoanService $service) {}

    public function index(Request $request){
        return Inertia::render('HR/EmployeeLoans/Index', [
            'loans' => $this->service->getAll($request->all()),
            'employees' => \App\Models\Organization\Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->get(),
        ]);
    }

    public function create(){
        return Inertia::render('HR/EmployeeLoans/Form', [
            'employees' => \App\Models\Organization\Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->get(),
        ]);
    }

    public function store(EmployeeLoanRequest $request){
        try {
            $this->service->create($request->validated());
            return redirect()
                ->route('hr.employee-loans.index')
                ->with('success', 'Loan created successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function show(EmployeeLoan $employeeLoan){
        return Inertia::render('HR/EmployeeLoans/Show', [
            'loan' => $employeeLoan->load(['employee', 'installments']),
        ]);
    }

    public function destroy(EmployeeLoan $employeeLoan){
        if ($employeeLoan->paid_amount > 0) {
            return back()->with('error', 'Cannot delete loan with payments.');
        }

        $this->service->delete($employeeLoan);
        return back()->with('success', 'Loan deleted.');
    }

  
    public function markInstallmentPaid(EmployeeLoanInstallment $installment){
        try {
            $this->service->markInstallmentPaid($installment);
            return back()->with('success', 'Installment marked as paid.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}