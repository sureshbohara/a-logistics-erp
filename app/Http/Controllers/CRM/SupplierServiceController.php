<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\SupplierServiceRequest;
use App\Models\CRM\{Supplier, SupplierService};
use App\Services\CRM\SupplierServiceService;

class SupplierServiceController extends Controller
{
    public function __construct(protected SupplierServiceService $service) {}

    public function store(SupplierServiceRequest $request, Supplier $supplier)
    {
        $data = $request->validated();
        $data['supplier_id'] = $supplier->id;
        $this->service->create($data);
        return back()->with('success', 'Service added.');
    }

    public function update(SupplierServiceRequest $request, Supplier $supplier, SupplierService $service)
    {
        abort_unless($service->supplier_id === $supplier->id, 404);
        $this->service->update($service, $request->validated());
        return back()->with('success', 'Service updated.');
    }

    public function destroy(Supplier $supplier, SupplierService $service)
    {
        abort_unless($service->supplier_id === $supplier->id, 404);
        $this->service->delete($service);
        return back()->with('success', 'Service deleted.');
    }
}