<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\DepartmentRequest;
use App\Models\Organization\Department;
use App\Services\Organization\DepartmentService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentController extends Controller
{
    public function __construct(protected DepartmentService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Departments/Index', [
            'departments' => $this->service->getAll($request->all()),
            'filters'     => $request->only('search', 'is_active', 'branch_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Organization/Departments/Form', [
            'department'   => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(DepartmentRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('organization.departments.index')
            ->with('success', 'Department created successfully.');
    }

    public function edit(Department $department){
        return Inertia::render('Organization/Departments/Form', [
            'department'   => $department,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(DepartmentRequest $request, Department $department){
        $this->service->update($department, $request->validated());
        return redirect()->route('organization.departments.index')
            ->with('success', 'Department updated successfully.');
    }

    public function destroy(Department $department){
        $this->service->delete($department);
        return back()->with('success', 'Department deleted successfully.');
    }

    public function updateStatus(Request $request, Department $department){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($department, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Department status updated.');
    }
}