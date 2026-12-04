<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\CreditNoteRequest;
use App\Models\Finance\CreditNote;
use App\Models\Finance\Invoice;
use App\Services\Finance\CreditNoteService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CreditNoteController extends Controller
{
    public function __construct(protected CreditNoteService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/CreditNotes/Index', [
            'creditNotes' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        $tenantId = Auth::user()->tenant_id;
        
        return Inertia::render('Finance/CreditNotes/Form', [
            'creditNote' => null,
            ...$this->service->getDropdownData(),
            'invoices' => Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->select('id', 'invoice_number', 'customer_id', 'total_amount', 'status')
                ->orderBy('invoice_date', 'desc')
                ->get(),
        ]);
    }

    public function store(CreditNoteRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('finance.credit-notes.index')
            ->with('success', 'Credit note created successfully.');
    }

    public function show(CreditNote $creditNote){
        $creditNote->load(['customer', 'invoice', 'branch', 'currency']);
        
        return Inertia::render('Finance/CreditNotes/Show', [
            'creditNote' => $creditNote,
        ]);
    }

    public function edit(CreditNote $creditNote){
        $tenantId = Auth::user()->tenant_id;
        
        return Inertia::render('Finance/CreditNotes/Form', [
            'creditNote' => $creditNote,
            ...$this->service->getDropdownData(),
            'invoices' => Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->select('id', 'invoice_number', 'customer_id', 'total_amount', 'status')
                ->orderBy('invoice_date', 'desc')
                ->get(),
        ]);
    }

    public function update(CreditNoteRequest $request, CreditNote $creditNote)
    {
        $this->service->update($creditNote, $request->validated());
        return redirect()->route('finance.credit-notes.index')
            ->with('success', 'Credit note updated successfully.');
    }

    public function destroy(CreditNote $creditNote)
    {
        $this->service->delete($creditNote);
        return back()->with('success', 'Credit note deleted successfully.');
    }

    public function apply(CreditNote $creditNote)
    {
        $this->service->apply($creditNote);
        return back()->with('success', 'Credit note applied successfully.');
    }
}