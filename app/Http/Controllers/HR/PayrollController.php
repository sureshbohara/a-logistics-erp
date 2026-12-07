<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\PayrollRequest;
use App\Models\HR\PayrollRun;
use App\Models\HR\PayrollItem;
use App\Services\HR\PayrollService;
use Illuminate\Http\Request;
use Inertia\Inertia;


class PayrollController extends Controller
{
    public function __construct(protected PayrollService $service) {}

  
    public function index(Request $request)
    {
        return Inertia::render('HR/Payrolls/Index', [
            'payrolls' => $this->service->getAll($request->all()),
            'filters'  => $request->only('status', 'month', 'year'),
            ...$this->service->getDropdownData(),
        ]);
    }

  
    public function create()
    {
        return Inertia::render('HR/Payrolls/Form', [
            ...$this->service->getDropdownData(),
        ]);
    }

 
    public function store(PayrollRequest $request)
    {
        try {
            $payroll = $this->service->create($request->validated());
            return redirect()
                ->route('hr.payrolls.show', $payroll->id)
                ->with('success', 'Payroll run created.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

  
    public function show(PayrollRun $payroll)
    {
        return Inertia::render('HR/Payrolls/Show', [
            'payroll' => $payroll->load(['branch', 'items.employee', 'items.components']),
        ]);
    }

   
    public function process(PayrollRun $payroll)
    {
        try {
            $this->service->process($payroll);
            return back()->with('success', 'Payroll processed successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

 
    public function markPaid(PayrollRun $payroll)
    {
        try {
            $this->service->markPaid($payroll);
            return back()->with('success', 'Payroll marked as paid.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }


    public function markItemPaid(PayrollRun $payroll, PayrollItem $item){
        try {
            $this->service->markItemPaid($payroll, $item);
            return back()->with('success', 'Employee payment marked as paid successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

  
    public function destroy(PayrollRun $payroll)
    {
        if ($payroll->status !== 'draft') {
            return back()->with('error', 'Only draft payrolls can be deleted.');
        }

        $this->service->delete($payroll);
        return back()->with('success', 'Payroll deleted.');
    }
}