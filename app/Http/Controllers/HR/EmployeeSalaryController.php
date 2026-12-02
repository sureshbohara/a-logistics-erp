<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\EmployeeSalaryRequest;
use App\Models\HR\EmployeeSalary;
use App\Services\HR\EmployeeSalaryService;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeSalaryController extends Controller
{
    public function __construct(protected EmployeeSalaryService $service) {}

    public function index(Request $request){
        return Inertia::render('HR/EmployeeSalaries/Index', [
            'salaries' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(EmployeeSalaryRequest $request){
        try {
            $this->service->create($request->validated());
            return back()->with('success', 'Salary record created.');
        } catch (QueryException $e) {
            return back()->with('error', 'Could not create salary record.');
        }
    }


    public function update(EmployeeSalaryRequest $request, EmployeeSalary $employee_salary){
        $this->service->update($employee_salary, $request->validated());
        return back()->with('success', 'Salary updated.');
    }


    public function destroy(EmployeeSalary $employee_salary){
        $deleted = $this->service->delete($employee_salary);

        return $deleted
            ? back()->with('success', 'Salary deleted.')
            : back()->with('error', 'Failed to delete salary record.');
    }
    
}