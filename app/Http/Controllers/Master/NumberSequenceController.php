<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\NumberSequenceRequest;
use App\Models\Master\NumberSequence;
use App\Services\Master\NumberSequenceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NumberSequenceController extends Controller
{
    public function __construct(protected NumberSequenceService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/NumberSequences/Index', [
            'sequences' => $this->service->getAll($request->all()),
        ]);
    }


    public function store(NumberSequenceRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Number sequence created successfully.'); 
    }

    public function update(NumberSequenceRequest $request, NumberSequence $numberSequence){
        $this->service->update($numberSequence, $request->validated());
        return back()->with('success', 'Number sequence updated successfully.'); 
    }

    public function destroy(NumberSequence $numberSequence){
        $this->service->delete($numberSequence);
        return back()->with('success', 'Number sequence deleted successfully.'); 
    }
}