<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerRequest;
use App\Models\CRM\Customer;
use App\Services\CRM\CustomerService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerController extends Controller
{
    public function __construct(protected CustomerService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/Customers/Index', [
            'customers' => $this->service->getAll($request->all()),
            'filters'   => $request->only('search', 'status', 'customer_type'),
        ]);
    }

    public function create(){
        return Inertia::render('CRM/Customers/Form', [
            'customer'     => null,
            'dropdownData' => $this->service->getDropdownData(), 
        ]);
    }

    public function store(CustomerRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('crm.customers.index')->with('success', 'Customer created.');
    }



    public function show(Customer $customer){
        return Inertia::render('CRM/Customers/Show', [
            'customer' => $customer->load([
                'country', 'currency', 'paymentTerm', 'assignedSalesPerson',
                'contacts', 'addresses.country', 'customerDocuments',
            ]),
            'countries' => \App\Models\Organization\Country::active()
                ->select('id', 'country_name')
                ->get(),
        ]);
    }

    public function edit(Customer $customer){
        return Inertia::render('CRM/Customers/Form', [
            'customer'     => $customer,
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function update(CustomerRequest $request, Customer $customer){
        $this->service->update($customer, $request->validated());
        return redirect()->route('crm.customers.index')->with('success', 'Customer updated.');
    }

    public function destroy(Customer $customer){
        $this->service->delete($customer);
        return back()->with('success', 'Customer deleted.');
    }

    public function updateStatus(Request $request, Customer $customer){
        $request->validate(['status' => 'required|in:active,inactive,blacklisted']);
        $this->service->updateStatus($customer, $request->status);
        return back()->with('success', 'Status updated.');
    }
}