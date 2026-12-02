<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobChecklist;
use App\Models\Organization\Department;
use App\Services\BaseService;

class JobChecklistService extends BaseService
{
    protected array $filterable = ['job_id', 'status', 'department_id'];
    protected array $relations  = ['job', 'department', 'completedBy'];

    protected function model(): string
    {
        return JobChecklist::class;
    }

    public function getDropdownData(): array
    {
        return [
            'departments' => Department::active()->select('id', 'department_name')->get(),
        ];
    }
}