<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobAssignment;
use App\Models\Organization\{Department, Employee};
use App\Services\BaseService;

class JobAssignmentService extends BaseService
{
    protected array $filterable = ['job_id', 'status', 'employee_id', 'department_id'];
    protected array $relations  = ['job', 'employee', 'department', 'assignedBy'];

    protected function model(): string
    {
        return JobAssignment::class;
    }

    public function getDropdownData(): array
    {
        return [
            'employees'   => Employee::active()->select('id', 'first_name', 'last_name')->get(),
            'departments' => Department::active()->select('id', 'department_name')->get(),
        ];
    }
}