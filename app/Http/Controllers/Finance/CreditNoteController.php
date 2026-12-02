<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\CreditNoteRequest;
use App\Models\Finance\CreditNote;
use App\Services\Finance\CreditNoteService;
use Illuminate\Http\Request;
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

    public function store(CreditNoteRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Credit note created successfully.');
    }

    public function update(CreditNoteRequest $request, CreditNote $creditNote)
    {
        $this->service->update($creditNote, $request->validated());
        return back()->with('success', 'Credit note updated successfully.');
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