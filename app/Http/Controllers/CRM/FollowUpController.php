<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\FollowUpRequest;
use App\Models\CRM\FollowUp;
use App\Services\CRM\FollowUpService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FollowUpController extends Controller
{
    public function __construct(protected FollowUpService $service) {}

    public function index(Request $request){
    return Inertia::render('CRM/FollowUps/Index', [
        'followUps' => $this->service->getAll($request->all()),
        'filters'   => $request->only('search', 'status', 'employee_id', 'follow_up_type'),
        'employees' => \App\Models\Organization\Employee::active()
            ->select('id', 'first_name', 'last_name')
            ->get(),
        'leads'     => \App\Models\CRM\Lead::select('id', 'name', 'company_name')
            ->latest()
            ->limit(100)
            ->get(),
        'customers' => \App\Models\CRM\Customer::active()
            ->select('id', 'customer_code', 'company_name', 'contact_person')
            ->limit(100)
            ->get(),
    ]);
}

    public function create()
    {
        return Inertia::render('CRM/FollowUps/Form', [
            'followUp' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(FollowUpRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Follow-up created.');
    }

    public function edit(FollowUp $followUp)
    {
        return Inertia::render('CRM/FollowUps/Form', [
            'followUp' => $followUp,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(FollowUpRequest $request, FollowUp $followUp)
    {
        $this->service->update($followUp, $request->validated());
        return back()->with('success', 'Follow-up updated.');
    }

    public function destroy(FollowUp $followUp)
    {
        $this->service->delete($followUp);
        return back()->with('success', 'Follow-up deleted.');
    }

    public function complete(FollowUp $followUp)
{
    $this->service->complete($followUp);
    return back()->with('success', 'Follow-up marked as completed.');
}

}