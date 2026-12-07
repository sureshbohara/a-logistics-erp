<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerQuotationRequest;
use App\Models\CRM\CustomerQuotation;
use App\Services\CRM\CustomerQuotationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerQuotationController extends Controller
{
    public function __construct(protected CustomerQuotationService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/CustomerQuotations/Index', [
            'quotations' => $this->service->getAll($request->all()),
            'filters'    => $request->only('search', 'status', 'customer_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('CRM/CustomerQuotations/Form', [
            'quotation' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(CustomerQuotationRequest $request)
    {
        $this->service->create($request->validated());

        return redirect()
            ->route('crm.customer-quotations.index')
            ->with('success', 'Quotation created.');
    }

    public function show(CustomerQuotation $customerQuotation)
    {
        return Inertia::render('CRM/CustomerQuotations/Show', [
            'quotation' => $customerQuotation->load([
                'customer',
                'lead',
                'branch',
                'currency',
                'paymentTerm',
                'salesPerson',
                'originLocation',
                'destinationLocation',
                'items.chargeCode',
                'items.tax',
                'convertedJob',
            ]),
        ]);
    }

    public function edit(CustomerQuotation $customerQuotation)
    {
        return Inertia::render('CRM/CustomerQuotations/Form', [
            'quotation' => $customerQuotation->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(CustomerQuotationRequest $request, CustomerQuotation $customerQuotation)
    {
        $this->service->update($customerQuotation, $request->validated());

        return redirect()
            ->route('crm.customer-quotations.index')
            ->with('success', 'Quotation updated.');
    }

    public function destroy(CustomerQuotation $customerQuotation)
    {
        $this->service->delete($customerQuotation);
        return back()->with('success', 'Quotation deleted.');
    }

    public function updateStatus(Request $request, CustomerQuotation $customerQuotation)
    {
        $request->validate([
            'status' => 'required|in:draft,sent,accepted,rejected,expired,converted',
        ]);

        $this->service->updateStatus($customerQuotation, $request->status);

        return back()->with('success', 'Status updated.');
    }

    public function convert(CustomerQuotation $customerQuotation)
    {
        if ($customerQuotation->converted_job_id) {
            return back()->with('error', 'Quotation already converted to a job.');
        }

        $job = $this->service->convertToJob($customerQuotation);

        return redirect()
            ->route('jobs.show', $job->id)
            ->with('success', 'Quotation converted to job successfully.');
    }
}