<?php

namespace App\Services\Organization;

use App\Models\Organization\{Department, Branch, Employee};
use App\Services\BaseService;

class DepartmentService extends BaseService
{
    protected array $searchable = ['department_name', 'department_code'];
    protected array $filterable = ['is_active', 'branch_id'];
    protected array $relations  = ['branch', 'manager'];

    protected function model(): string
    {
        return Department::class;
    }

    public function getDropdownData(): array
    {
        return [
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
            'managers' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn($emp) => [
                    'id' => $emp->id,
                    'name' => trim("{$emp->first_name} {$emp->last_name}")
                ]),
        ];
    }
}