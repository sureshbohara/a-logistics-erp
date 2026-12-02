<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerAddressRequest;
use App\Models\CRM\{Customer, CustomerAddress};
use App\Services\CRM\CustomerAddressService;

class CustomerAddressController extends Controller
{
    public function __construct(protected CustomerAddressService $service) {}

    public function store(CustomerAddressRequest $request, Customer $customer){
        $data = $request->validated();
        $data['customer_id'] = $customer->id;
        $this->service->create($data);
        return back()->with('success', 'Address added.');
    }

    public function update(CustomerAddressRequest $request, Customer $customer, CustomerAddress $address){
        abort_unless($address->customer_id === $customer->id, 404);
        $this->service->update($address, $request->validated());
        return back()->with('success', 'Address updated.');
    }

    public function destroy(Customer $customer, CustomerAddress $address){
        abort_unless($address->customer_id === $customer->id, 404);

        $this->service->delete($address);
        return back()->with('success', 'Address deleted.');
    }
}