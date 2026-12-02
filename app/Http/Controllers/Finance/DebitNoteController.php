<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\DebitNoteRequest;
use App\Models\Finance\DebitNote;
use App\Services\Finance\DebitNoteService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DebitNoteController extends Controller
{
    public function __construct(protected DebitNoteService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/DebitNotes/Index', [
            'debitNotes' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(DebitNoteRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Debit note created successfully.');
    }

    public function update(DebitNoteRequest $request, DebitNote $debitNote)
    {
        $this->service->update($debitNote, $request->validated());
        return back()->with('success', 'Debit note updated successfully.');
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