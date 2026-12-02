<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\JournalEntryRequest;
use App\Models\Finance\JournalEntry;
use App\Services\Finance\JournalEntryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JournalEntryController extends Controller
{
    public function __construct(protected JournalEntryService $service) {}


    public function index(Request $request){
        return Inertia::render('Finance/JournalEntries/Index', [
            'entries' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Finance/JournalEntries/Form', [
            'journalEntry' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(JournalEntryRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('finance.journal-entries.index')->with('success', 'Journal entry created successfully.');
    }

    public function show(JournalEntry $journalEntry){
        $journalEntry->load([
            'lines.account',
            'branch',
            'currency',
            'accountingPeriod',
            'postedBy', 
        ]);
        
        return Inertia::render('Finance/JournalEntries/Show', [
            'journalEntry' => $journalEntry,
            'postedByUser' => $journalEntry->postedBy,
        ]);
    }

    public function edit(JournalEntry $journalEntry){
        return Inertia::render('Finance/JournalEntries/Form', [
            'journalEntry' => $journalEntry->load('lines'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(JournalEntryRequest $request, JournalEntry $journalEntry){
        $this->service->update($journalEntry, $request->validated());
        return redirect()->route('finance.journal-entries.index')->with('success', 'Journal entry updated successfully.');
    }

    public function destroy(JournalEntry $journalEntry){
        $this->service->delete($journalEntry);
        return back()->with('success', 'Journal entry deleted successfully.');
    }

    public function post(JournalEntry $journalEntry){
        $this->service->post($journalEntry);
        return back()->with('success', 'Journal entry posted successfully.');
    }

    public function reverse(JournalEntry $journalEntry) {
        $this->service->reverse($journalEntry);
        return back()->with('success', 'Journal entry reversed successfully.');
    }
}