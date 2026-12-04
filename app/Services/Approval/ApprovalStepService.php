<?php

namespace App\Services\Approval;

use App\Models\Approval\ApprovalStep;
use App\Models\Auth\Role;
use App\Models\Organization\Department;
use App\Services\BaseService;

class ApprovalStepService extends BaseService
{
  
    protected array $filterable = [
        'workflow_id',
        'role_id',
        'department_id',
    ];

 
    protected array $relations = [
        'workflow',
        'role',
        'department',
    ];

 
    protected string $defaultSort = 'step_order';

 
    protected string $defaultDirection = 'asc';


    protected function model(): string
    {
        return ApprovalStep::class;
    }


    public function getDropdownData(): array
    {
        $rolesQuery = Role::query();

        if (method_exists(Role::class, 'scopeActive')) {
            $rolesQuery->active();
        }

        $roles = $rolesQuery
            ->get()
            ->map(function (Role $role): array {
                return [
                    'value' => (string) $role->id,
                    'label' => $role->role_name
                        ?? $role->name
                        ?? 'Unknown Role',
                ];
            })
            ->values();

        $departmentsQuery = Department::query();

        if (method_exists(Department::class, 'scopeActive')) {
            $departmentsQuery->active();
        }

        $departments = $departmentsQuery
            ->get()
            ->map(function (Department $department): array {
                return [
                    'value' => (string) $department->id,
                    'label' => $department->department_name
                        ?? 'Unknown Department',
                ];
            })
            ->values();

        return [
            'roles' => $roles,
            'departments' => $departments,
        ];
    }
}