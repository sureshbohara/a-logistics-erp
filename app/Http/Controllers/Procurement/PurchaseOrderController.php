<?php

namespace App\Http\Controllers\Procurement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Procurement\PurchaseOrderRequest;
use App\Models\Procurement\PurchaseOrder;
use App\Services\Procurement\PurchaseOrderService;
use App\Services\Approval\ApprovalService;
use Illuminate\Http\Request;

class PurchaseOrderController extends Controller
{
    public function __construct(
        protected PurchaseOrderService $service,
        protected ApprovalService $approvalService
    ) {}

    public function index(Request $request)
    {
        return inertia('Procurement/PurchaseOrders/Index', [
            'orders'  => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'supplier_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return inertia('Procurement/PurchaseOrders/Form', [
            'purchaseOrder' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(PurchaseOrderRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('procurement.purchase-orders.index')->with('success', 'Purchase order created successfully.');
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return inertia('Procurement/PurchaseOrders/Show', [
            'purchaseOrder' => $purchaseOrder->load(['items', 'supplier', 'branch', 'currency', 'request', 'approvedBy', 'createdBy']),
        ]);
    }

    public function edit(PurchaseOrder $purchaseOrder)
    {
        return inertia('Procurement/PurchaseOrders/Form', [
            'purchaseOrder' => $purchaseOrder->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(PurchaseOrderRequest $request, PurchaseOrder $purchaseOrder)
    {
        $oldStatus = $purchaseOrder->status;
        $newStatus = $request->status;
        
        $this->service->update($purchaseOrder, $request->validated());
        
        if ($oldStatus === 'draft' && $newStatus === 'pending_approval') {
            try {
                $this->approvalService->createRequest(
                    'PurchaseOrder',
                    $purchaseOrder->id,
                    $request->delivery_terms ?? 'Purchase Order approval request'
                );
            } catch (\Exception $e) {
                return back()->with('error', 'PO updated, but Approval failed: ' . $e->getMessage());
            }
        }
        
        return redirect()->route('procurement.purchase-orders.index')->with('success', 'Purchase order updated successfully.');
    }

    public function destroy(PurchaseOrder $purchaseOrder)
    {
        $this->service->delete($purchaseOrder);
        return back()->with('success', 'Purchase order deleted successfully.');
    }

    public function approve(PurchaseOrder $purchaseOrder)
    {
        $this->service->approve($purchaseOrder);
        return back()->with('success', 'PO approved successfully.');
    }

    public function send(PurchaseOrder $purchaseOrder)
    {
        $this->service->send($purchaseOrder);
        return back()->with('success', 'PO sent to supplier successfully.');
    }
}