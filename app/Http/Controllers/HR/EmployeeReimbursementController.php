<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\EmployeeReimbursementRequest;
use App\Models\HR\EmployeeReimbursement;
use App\Services\HR\EmployeeReimbursementService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeReimbursementController extends Controller
{
    public function __construct(protected EmployeeReimbursementService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/Reimbursements/Index', [
            'reimbursements' => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status'), 
            ...$this->service->getDropdownData(),
        ]);
    }


    public function store(EmployeeReimbursementRequest $request){
        try {
            $this->service->create($request->validated());
            
            return redirect()
                ->route('hr.reimbursements.index')
                ->with('success', 'Reimbursement submitted successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function show(EmployeeReimbursement $reimbursement){
        return Inertia::render('HR/Reimbursements/Show', [
            'reimbursement' => $reimbursement->load(['employee', 'currency', 'approvedBy', 'payrollRun']),
        ]);
    }

    public function approve(EmployeeReimbursement $reimbursement){
        $this->service->approve($reimbursement);
        return back()->with('success', 'Reimbursement approved.');
    }

    public function reject(EmployeeReimbursement $reimbursement){
        $this->service->reject($reimbursement);
        return back()->with('success', 'Reimbursement rejected.');
    }

    public function destroy(EmployeeReimbursement $reimbursement){
        if (in_array($reimbursement->status, ['approved', 'paid'])) {
            return back()->with('error', 'Cannot delete approved or paid reimbursements.');
        }
        $this->service->delete($reimbursement);
        return back()->with('success', 'Reimbursement deleted.');
    }
}