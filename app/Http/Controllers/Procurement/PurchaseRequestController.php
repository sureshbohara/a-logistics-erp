<?php

namespace App\Http\Controllers\Procurement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Procurement\PurchaseRequestRequest;
use App\Models\Procurement\PurchaseRequest;
use App\Services\Procurement\PurchaseRequestService;
use App\Services\Approval\ApprovalService;
use Illuminate\Http\Request;

class PurchaseRequestController extends Controller
{
    public function __construct(
        protected PurchaseRequestService $service,
        protected ApprovalService $approvalService
    ) {}

    public function index(Request $request)
    {
        return inertia('Procurement/PurchaseRequests/Index', [
            'requests' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'priority'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return inertia('Procurement/PurchaseRequests/Form', [
            'purchaseRequest' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(PurchaseRequestRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('procurement.purchase-requests.index')->with('success', 'Purchase request created successfully.');
    }

    public function show(PurchaseRequest $purchaseRequest)
    {
        $purchaseRequest->load([
            'items',
            'branch',
            'department',
            'requestedBy:id,name,first_name,last_name,email',
            'approvedBy:id,name,first_name,last_name,email',
            'currency',
            'job',
        ]);

        return inertia('Procurement/PurchaseRequests/Show', [
            'purchaseRequest' => $purchaseRequest,
        ]);
    }

    public function edit(PurchaseRequest $purchaseRequest)
    {
        return inertia('Procurement/PurchaseRequests/Form', [
            'purchaseRequest' => $purchaseRequest->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(PurchaseRequestRequest $request, PurchaseRequest $purchaseRequest)
    {
        $oldStatus = $purchaseRequest->status;
        $newStatus = $request->status;
        
        $this->service->update($purchaseRequest, $request->validated());
        
        if ($oldStatus !== 'submitted' && $newStatus === 'submitted') {
            try {
                $this->approvalService->createRequest(
                    'PurchaseRequest',
                    $purchaseRequest->id,
                    $request->purpose ?? 'Purchase Request approval'
                );
            } catch (\Exception $e) {
                return back()->with('error', 'Request updated, but Approval failed: ' . $e->getMessage());
            }
        }
        
        return redirect()->route('procurement.purchase-requests.index')->with('success', 'Purchase request updated successfully.');
    }

    public function destroy(PurchaseRequest $purchaseRequest)
    {
        $this->service->delete($purchaseRequest);
        return back()->with('success', 'Purchase request deleted successfully.');
    }

    public function approve(PurchaseRequest $purchaseRequest)
    {
        $this->service->approve($purchaseRequest);
        return back()->with('success', 'Request approved successfully.');
    }
}