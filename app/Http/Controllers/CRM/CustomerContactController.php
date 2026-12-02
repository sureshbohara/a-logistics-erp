<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerContactRequest;
use App\Models\CRM\{Customer, CustomerContact};
use App\Services\CRM\CustomerContactService;

class CustomerContactController extends Controller
{
    public function __construct(protected CustomerContactService $service) {}

    public function store(CustomerContactRequest $request, Customer $customer){
        $data = $request->validated();
        $data['customer_id'] = $customer->id;
        $this->service->create($data);
        return back()->with('success', 'Contact added.');
    }

    public function update(CustomerContactRequest $request, Customer $customer, CustomerContact $contact){
        abort_unless($contact->customer_id === $customer->id, 404);

        $this->service->update($contact, $request->validated());
        return back()->with('success', 'Contact updated.');
    }

    public function destroy(Customer $customer, CustomerContact $contact){
        abort_unless($contact->customer_id === $customer->id, 404);
        $this->service->delete($contact);
        return back()->with('success', 'Contact deleted.');
    }
}