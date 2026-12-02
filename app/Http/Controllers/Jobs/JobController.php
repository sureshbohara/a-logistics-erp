<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobRequest;
use App\Models\Jobs\Job;
use App\Services\Jobs\JobService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JobController extends Controller
{
    public function __construct(protected JobService $service) {}

    public function index(Request $request){
        return Inertia::render('Jobs/Index', [
            'jobs'    => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'customer_id', 'service_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Jobs/Form', [
            'job' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(JobRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('jobs.index')->with('success', 'Job created successfully.');
    }

    public function show(Job $job){
        return Inertia::render('Jobs/Show', [
            'job' => $job->load([
                'customer', 'branch', 'currency', 'customerQuotation',
                'originCountry', 'destinationCountry',
                'assignedEmployee', 'salesPerson',
                'notes.employee',
                'costs.currency', 'costs.creator',
                'revenues.currency', 'revenues.creator',
                'assignments.employee', 'assignments.department', 'assignments.assignedBy',
                'services.department', 'services.chargeCode', 'services.currency',
                'checklists.department', 'checklists.completedBy',
                'jobDocuments.uploader',
                'closure.closedBy', 'closure.approvedBy',

                'purchaseRequests.department', 'purchaseRequests.requestedBy', 'purchaseRequests.currency',
                'purchaseOrders.supplier', 'purchaseOrders.currency', 'purchaseOrders.items',

            ]),
            'employees'   => \App\Models\Organization\Employee::active()
                ->select('id', 'first_name', 'last_name')->get(),
            'departments' => \App\Models\Organization\Department::active()
                ->select('id', 'department_name')->get(),
            'chargeCodes' => \App\Models\Master\ChargeCode::active()
                ->select('id', 'charge_code', 'charge_name', 'default_price')->get(),
            'currencies'  => \App\Models\Organization\Currency::active()
                ->select('id', 'code', 'name')->get(),
        ]);
    }

    public function edit(Job $job){
        return Inertia::render('Jobs/Form', [
            'job' => $job,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(JobRequest $request, Job $job){
        $this->service->update($job, $request->validated());
        return redirect()->route('jobs.index')->with('success', 'Job updated successfully.');
    }

    public function destroy(Job $job){
        $this->service->delete($job);
        return back()->with('success', 'Job deleted successfully.');
    }

    public function updateStatus(Request $request, Job $job){
        $request->validate([
            'status' => 'required|in:draft,open,in_progress,pending_approval,completed,closed,cancelled',
        ]);
        $this->service->update($job, ['status' => $request->status]);
        return back()->with('success', 'Job status updated.');
    }
}