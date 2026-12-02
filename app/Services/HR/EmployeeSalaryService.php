<?php

namespace App\Services\HR;

use App\Models\HR\{EmployeeSalary, SalaryComponent};
use App\Models\Organization\Employee;
use App\Services\BaseService;

class EmployeeSalaryService extends BaseService
{
    protected array $filterable = ['employee_id', 'salary_component_id', 'is_active'];
    protected array $relations  = ['employee', 'component'];

    protected function model(): string
    {
        return EmployeeSalary::class;
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->orderBy('first_name')
                ->get(),

            'components' => SalaryComponent::active()
                ->select('id', 'component_name', 'component_code',
                         'component_type', 'calculation_type', 'default_value')
                ->orderBy('component_name')
                ->get(),
        ];
    }
}