<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\DebitNoteRequest;
use App\Models\Finance\Bill;
use App\Models\Finance\DebitNote;
use App\Services\Finance\DebitNoteService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;


class DebitNoteController extends Controller
{
  
    protected DebitNoteService $service;

 
    public function __construct(DebitNoteService $service)
    {
        $this->service = $service;
    }

   
    public function index(Request $request)
    {
        return Inertia::render('Finance/DebitNotes/Index', [
            'debitNotes' => $this->service->getAll($request->all()),
            'filters'    => $request->only('search', 'status', 'supplier_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

  
    public function create(){
        $tenantId = Auth::user()->tenant_id;
        return Inertia::render('Finance/DebitNotes/Form', [
            'debitNote' => null,
            ...$this->service->getDropdownData(),
            'bills' => Bill::where('tenant_id', $tenantId)
            ->whereIn('status', ['received', 'partial', 'overdue'])
            ->select('id', 'bill_number', 'supplier_id', 'total_amount', 'status')
            ->orderBy('bill_date', 'desc')
            ->get(),
        ]);
    }
    

    public function store(DebitNoteRequest $request)
    {
        $this->service->create($request->validated());

        return redirect()
            ->route('finance.debit-notes.index')
            ->with('success', 'Debit note created successfully.');
    }

    public function show(DebitNote $debitNote)
    {
        $debitNote->load(['supplier', 'bill', 'branch', 'currency']);

        return Inertia::render('Finance/DebitNotes/Show', [
            'debitNote' => $debitNote,
        ]);
    }

 
    public function edit(DebitNote $debitNote)
    {
        $tenantId = Auth::user()->tenant_id;

        return Inertia::render('Finance/DebitNotes/Form', [
            'debitNote' => $debitNote,
            ...$this->service->getDropdownData(),
            'bills' => Bill::where('tenant_id', $tenantId)
                ->whereIn('status', ['received', 'partial', 'overdue'])
                ->select('id', 'bill_number', 'supplier_id', 'total_amount', 'status')
                ->orderBy('bill_date', 'desc')
                ->get(),
        ]);
    }

 
    public function update(DebitNoteRequest $request, DebitNote $debitNote)
    {
        $this->service->update($debitNote, $request->validated());

        return redirect()
            ->route('finance.debit-notes.index')
            ->with('success', 'Debit note updated successfully.');
    }


    public function destroy(DebitNote $debitNote)
    {
        $this->service->delete($debitNote);

        return back()->with('success', 'Debit note deleted successfully.');
    }

   
    public function apply(DebitNote $debitNote)
    {
        $this->service->apply($debitNote);

        return back()->with('success', 'Debit note applied successfully.');
    }
}