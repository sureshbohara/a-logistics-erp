<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerDocumentRequest;
use App\Models\CRM\{Customer, CustomerDocument};
use App\Services\CRM\CustomerDocumentService;

class CustomerDocumentController extends Controller
{
    public function __construct(protected CustomerDocumentService $service) {}

    public function store(CustomerDocumentRequest $request, Customer $customer){
        $data = $request->validated();
        $data['customer_id'] = $customer->id;
        $this->service->create($data);
        return back()->with('success', 'Document uploaded.');
    }

    public function destroy(Customer $customer, CustomerDocument $document){
        abort_unless($document->customer_id === $customer->id, 404);

        $this->service->delete($document);
        return back()->with('success', 'Document deleted.');
    }
}