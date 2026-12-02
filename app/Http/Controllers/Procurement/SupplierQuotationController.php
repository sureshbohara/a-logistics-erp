<?php

namespace App\Http\Controllers\Procurement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Procurement\SupplierQuotationRequest;
use App\Models\Procurement\SupplierQuotation;
use App\Services\Procurement\SupplierQuotationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupplierQuotationController extends Controller
{
    public function __construct(
        protected SupplierQuotationService $service
    ) {}

    public function index(Request $request){
        return Inertia::render(
            'Procurement/SupplierQuotations/Index',
            [
                'quotations' => $this->service->getAll(
                    $request->all()
                ),
                'filters' => $request->only(
                    'search',
                    'status',
                    'supplier_id'
                ),
                ...$this->service->getDropdownData(),
            ]
        );
    }

    public function create(){
        return Inertia::render(
            'Procurement/SupplierQuotations/Form',
            [
                'supplierQuotation' => null,
                ...$this->service->getDropdownData(),
            ]
        );
    }

    public function store(SupplierQuotationRequest $request){
        $this->service->create($request->validated());

        return redirect()
            ->route('procurement.supplier-quotations.index')
            ->with('success', 'Quotation created successfully.');
    }

    public function show(SupplierQuotation $supplierQuotation){
        return Inertia::render(
            'Procurement/SupplierQuotations/Show',
            [
                'supplierQuotation' => $supplierQuotation->load([
                    'items',
                    'supplier',
                    'request',
                    'job',
                    'currency',
                    'branch',
                ]),
            ]
        );
    }

    public function edit(SupplierQuotation $supplierQuotation){
        return Inertia::render(
            'Procurement/SupplierQuotations/Form',
            [
                'supplierQuotation' => $supplierQuotation->load('items'),
                ...$this->service->getDropdownData(),
            ]
        );
    }

    public function update(
        SupplierQuotationRequest $request,
        SupplierQuotation $supplierQuotation
    ) {
        $this->service->update(
            $supplierQuotation,
            $request->validated()
        );

        return redirect()
            ->route('procurement.supplier-quotations.index')
            ->with('success', 'Quotation updated successfully.');
    }

    public function destroy(SupplierQuotation $supplierQuotation){
        $this->service->delete($supplierQuotation);

        return back()->with(
            'success',
            'Quotation deleted successfully.'
        );
    }

    public function updateStatus(
        Request $request,
        SupplierQuotation $supplierQuotation
    ) {
        $request->validate([
            'status' => 'required|in:draft,submitted,under_review,accepted,rejected,expired',
        ]);

        $this->service->updateStatus(
            $supplierQuotation,
            $request->status
        );

        return back()->with('success', 'Status updated.');
    }

    public function accept(SupplierQuotation $supplierQuotation){
        $this->service->accept($supplierQuotation);

        return back()->with(
            'success',
            'Quotation accepted successfully.'
        );
    }
}
