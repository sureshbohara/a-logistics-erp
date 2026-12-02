<?php

namespace App\Services\Approval;

use App\Models\Approval\ApprovalStep;
use App\Models\Auth\Role;
use App\Models\Organization\Department;
use App\Services\BaseService;

class ApprovalStepService extends BaseService
{
    protected array $filterable = ['workflow_id', 'role_id', 'department_id'];
    protected array $relations  = ['workflow', 'role', 'department'];
    protected string $defaultSort = 'step_order';
    protected string $defaultDirection = 'asc';

    protected function model(): string
    {
        return ApprovalStep::class;
    }

    public function getDropdownData(): array
    {
        return [
            'roles'       => Role::active()->select('id', 'role_name')->get(),
            'departments' => Department::active()->select('id', 'department_name')->get(),
        ];
    }
}