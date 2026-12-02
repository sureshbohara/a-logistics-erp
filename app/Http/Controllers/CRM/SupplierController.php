<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\SupplierRequest;
use App\Models\CRM\Supplier;
use App\Services\CRM\SupplierService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupplierController extends Controller
{
    public function __construct(protected SupplierService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/Suppliers/Index', [
            'suppliers' => $this->service->getAll($request->all()),
            'filters'   => $request->only('search', 'status', 'supplier_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('CRM/Suppliers/Form', [
            'supplier' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(SupplierRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('crm.suppliers.index')->with('success', 'Supplier created.');
    }


    public function show(Supplier $supplier){
    return Inertia::render('CRM/Suppliers/Show', [
        'supplier' => $supplier->load([
            'country',
            'currency',
            'paymentTerm',
            'contacts',
            'services.country',
            'supplierDocuments', 
        ]),
        'countries' => \App\Models\Organization\Country::active()
            ->select('id', 'country_name')
            ->get(),
    ]);
    }

    public function edit(Supplier $supplier)
    {
        return Inertia::render('CRM/Suppliers/Form', [
            'supplier' => $supplier,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(SupplierRequest $request, Supplier $supplier)
    {
        $this->service->update($supplier, $request->validated());
        return redirect()->route('crm.suppliers.index')->with('success', 'Supplier updated.');
    }

    public function destroy(Supplier $supplier)
    {
        $this->service->delete($supplier);
        return back()->with('success', 'Supplier deleted.');
    }

    public function updateStatus(Request $request, Supplier $supplier)
    {
        $request->validate(['status' => 'required|in:active,inactive,suspended']);
        $this->service->updateStatus($supplier, $request->status);
        return back()->with('success', 'Status updated.');
    }
}