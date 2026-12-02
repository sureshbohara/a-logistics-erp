<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\EmployeeRequest;
use App\Models\Organization\Employee;
use App\Services\Organization\EmployeeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function __construct(protected EmployeeService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Employees/Index', [
            'employees' => $this->service->getAll($request->all()),
            'filters'   => $request->only('search', 'status', 'branch_id', 'department_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Organization/Employees/Form', [
            'employee' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(EmployeeRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('organization.employees.index')
            ->with('success', 'Employee created successfully.');
    }

    public function show(Employee $employee){
        return Inertia::render('Organization/Employees/Show', [
            'employee' => $employee->load(['branch', 'department', 'designation', 'manager', 'documents']),
        ]);
    }

    public function edit(Employee $employee){
        return Inertia::render('Organization/Employees/Form', [
            'employee' => $employee,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(EmployeeRequest $request, Employee $employee){
        $this->service->update($employee, $request->validated());
        return redirect()->route('organization.employees.index')
            ->with('success', 'Employee updated successfully.');
    }

    public function destroy(Employee $employee){
        $this->service->delete($employee);
        return back()->with('success', 'Employee deleted successfully.');
    }


    public function updateStatus(Request $request, Employee $employee){
        $request->validate(['is_active' => 'required|boolean']);
        $newStatus = $request->boolean('is_active') ? 'active' : 'inactive';
        $this->service->update($employee, ['status' => $newStatus]);
        return back()->with('success', 'Employee status updated.');
    }
    
}