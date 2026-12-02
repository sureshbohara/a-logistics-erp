<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\BranchRequest;
use App\Models\Organization\Branch;
use App\Services\Organization\BranchService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BranchController extends Controller
{
    public function __construct(protected BranchService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Branches/Index', [
            'branches' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Organization/Branches/Form', [
            'branch' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BranchRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Branch created successfully.');
    }

    public function edit(Branch $branch){
        return Inertia::render('Organization/Branches/Form', [
            'branch' => $branch,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(BranchRequest $request, Branch $branch){
        $this->service->update($branch, $request->validated());
        return back()->with('success', 'Branch updated successfully.');
    }

    public function destroy(Branch $branch){
        $this->service->delete($branch);
        return back()->with('success', 'Branch deleted successfully.');
    }

    public function updateStatus(Request $request, Branch $branch){
        $request->validate(['status' => 'required|in:active,inactive']);
        $branch->update(['status' => $request->status]);
        return back()->with('success', 'Branch status updated successfully.');
    }
    
    
}