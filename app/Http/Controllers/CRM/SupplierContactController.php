<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\SupplierContactRequest;
use App\Models\CRM\{Supplier, SupplierContact};
use App\Services\CRM\SupplierContactService;

class SupplierContactController extends Controller
{
    public function __construct(protected SupplierContactService $service) {}

    public function store(SupplierContactRequest $request, Supplier $supplier)
    {
        $data = $request->validated();
        $data['supplier_id'] = $supplier->id;
        $this->service->create($data);
        return back()->with('success', 'Contact added.');
    }

    public function update(SupplierContactRequest $request, Supplier $supplier, SupplierContact $contact)
    {
        abort_unless($contact->supplier_id === $supplier->id, 404);
        $this->service->update($contact, $request->validated());
        return back()->with('success', 'Contact updated.');
    }

    public function destroy(Supplier $supplier, SupplierContact $contact)
    {
        abort_unless($contact->supplier_id === $supplier->id, 404);
        $this->service->delete($contact);
        return back()->with('success', 'Contact deleted.');
    }
}