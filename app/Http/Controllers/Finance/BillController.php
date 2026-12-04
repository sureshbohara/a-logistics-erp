<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BillRequest;
use App\Models\Finance\Bill;
use App\Services\Finance\BillService;
use App\Services\Approval\ApprovalService;
use Illuminate\Http\Request;
use Inertia\Inertia;


class BillController extends Controller
{
   
   


    public function __construct(protected BillService $service,protected ApprovalService $approvalService) {}
   
    public function index(Request $request){
        return Inertia::render('Finance/Bills/Index', [
            'bills'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'supplier_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Finance/Bills/Form', [
            'bill' => null,
            ...$this->service->getDropdownData(),
        ]);
    }


    public function store(BillRequest $request){
        $this->service->create($request->validated());

        return redirect()
            ->route('finance.bills.index')
            ->with('success', 'Bill created successfully.');
    }

    public function show(Bill $bill){
        $bill->load([
            'items',
            'supplier',
            'currency',
            'branch',
            'job',
            'paymentTerm',
            'items.chargeCode',
            'items.inventoryItem',
            'items.tax',
        ]);

        return Inertia::render('Finance/Bills/Show', [
            'bill' => $bill,
        ]);
    }


    public function edit(Bill $bill){
        return Inertia::render('Finance/Bills/Form', [
            'bill' => $bill->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }


    public function update(BillRequest $request, Bill $bill){
        $oldStatus = $bill->status;
        $newStatus = $request->status;
        $this->service->update($bill, $request->validated());
        if ($oldStatus === 'draft' && $newStatus === 'received') { 
            try {
                $this->approvalService->createRequest(
                    'Bill', 
                    $bill->id,
                    $request->notes ?? 'Bill approval request'
                );
            } catch (\Exception $e) {
                return back()->with('error', 'Bill updated, but Approval failed: ' . $e->getMessage());
            }
        }
        return redirect()->route('finance.bills.index')->with('success', 'Bill updated successfully.');
    }


    public function destroy(Bill $bill){
        $this->service->delete($bill);

        return back()->with('success', 'Bill deleted successfully.');
    }

    public function markPaid(Bill $bill){
        $this->service->markPaid($bill);

        return back()->with('success', 'Bill marked as paid successfully.');
    }
}