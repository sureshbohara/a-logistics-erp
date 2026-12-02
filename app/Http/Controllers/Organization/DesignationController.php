<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\DesignationRequest;
use App\Models\Organization\Designation;
use App\Services\Organization\DesignationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DesignationController extends Controller
{
    public function __construct(protected DesignationService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Designations/Index', [
            'designations' => $this->service->getAll($request->all()),
            'filters'      => $request->only('search', 'is_active', 'department_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Organization/Designations/Form', [
            'designation' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(DesignationRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('organization.designations.index')
            ->with('success', 'Designation created successfully.');
    }

    public function edit(Designation $designation){
        return Inertia::render('Organization/Designations/Form', [
            'designation' => $designation,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(DesignationRequest $request, Designation $designation){
        $this->service->update($designation, $request->validated());
        return redirect()->route('organization.designations.index')
            ->with('success', 'Designation updated successfully.');
    }

    public function destroy(Designation $designation){
        $this->service->delete($designation);
        return back()->with('success', 'Designation deleted successfully.');
    }

    public function updateStatus(Request $request, Designation $designation){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($designation, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Designation status updated.');
    }
}