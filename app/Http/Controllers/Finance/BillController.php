<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\BillRequest;
use App\Models\Finance\Bill;
use App\Services\Finance\BillService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BillController extends Controller
{
    public function __construct(protected BillService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/Bills/Index', [
            'bills'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'supplier_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Finance/Bills/Form', [
            'bill' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BillRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('finance.bills.index')->with('success', 'Bill created successfully.');
    }

    public function show(Bill $bill)
    {
        return Inertia::render('Finance/Bills/Show', [
            'bill' => $bill->load(['items', 'supplier', 'currency', 'branch', 'job']),
        ]);
    }

    public function edit(Bill $bill)
    {
        return Inertia::render('Finance/Bills/Form', [
            'bill' => $bill->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(BillRequest $request, Bill $bill)
    {
        $this->service->update($bill, $request->validated());
        return redirect()->route('finance.bills.index')->with('success', 'Bill updated successfully.');
    }

    public function destroy(Bill $bill)
    {
        $this->service->delete($bill);
        return back()->with('success', 'Bill deleted successfully.');
    }

    public function markPaid(Bill $bill)
    {
        $bill->update(['status' => 'paid', 'updated_by' => auth()->id()]);
        return back()->with('success', 'Bill marked as paid successfully.');
    }
}