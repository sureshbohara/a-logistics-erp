<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\SupplierDocumentRequest;
use App\Models\CRM\{Supplier, SupplierDocument};
use App\Services\CRM\SupplierDocumentService;

class SupplierDocumentController extends Controller
{
    public function __construct(protected SupplierDocumentService $service) {}

    public function store(SupplierDocumentRequest $request, Supplier $supplier)
    {
        $data = $request->validated();
        $data['supplier_id'] = $supplier->id;
        $this->service->create($data);
        return back()->with('success', 'Document uploaded.');
    }

    public function destroy(Supplier $supplier, SupplierDocument $document)
    {
        abort_unless($document->supplier_id === $supplier->id, 404);
        $this->service->delete($document);
        return back()->with('success', 'Document deleted.');
    }
}