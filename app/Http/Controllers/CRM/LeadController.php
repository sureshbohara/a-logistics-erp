<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\LeadRequest;
use App\Models\CRM\Lead;
use App\Services\CRM\LeadService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeadController extends Controller
{
    public function __construct(protected LeadService $service) {}

    public function index(Request $request){
        return Inertia::render('CRM/Leads/Index', [
            'leads'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'source'),
        ]);
    }

    public function create(){
        return Inertia::render('CRM/Leads/Form', [
            'lead' => null,
            ...$this->service->getDropdownData(), 
        ]);
    }

    public function store(LeadRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('crm.leads.index')->with('success', 'Lead created.');
    }

    public function show(Lead $lead){
        return Inertia::render('CRM/Leads/Show', [
            'lead' => $lead->load(['branch', 'currency', 'assignedTo', 'followUps.employee', 'convertedCustomer']),
            'employees' => \App\Models\Organization\Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ]);
    }

    public function edit(Lead $lead){
        return Inertia::render('CRM/Leads/Form', [
            'lead' => $lead,
            ...$this->service->getDropdownData(), 
        ]);
    }

    public function update(LeadRequest $request, Lead $lead){
        $this->service->update($lead, $request->validated());
        return redirect()->route('crm.leads.index')->with('success', 'Lead updated.');
    }

    public function destroy(Lead $lead){
        $this->service->delete($lead);
        return back()->with('success', 'Lead deleted.');
    }

    public function updateStatus(Request $request, Lead $lead){
        $request->validate(['status' => 'required|in:new,contacted,qualified,proposal,negotiation,won,lost']);
        $this->service->updateStatus($lead, $request->status);
        return back()->with('success', 'Status updated.');
    }

    public function convert(Lead $lead){
        if ($lead->converted_to_customer_id) {
            return back()->with('error', 'Lead is already converted.');
        }
        $customer = $this->service->convert($lead);
        return redirect()->route('crm.customers.show', $customer->id)->with('success', 'Lead converted to customer successfully.');
    }
}