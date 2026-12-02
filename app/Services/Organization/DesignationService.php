<?php

namespace App\Services\Organization;

use App\Models\Organization\{Designation, Department};
use App\Services\BaseService;

class DesignationService extends BaseService
{
    protected array $searchable = ['designation_name', 'designation_code'];
    protected array $filterable = ['is_active', 'department_id'];
    protected array $relations  = ['department'];

    protected function model(): string
    {
        return Designation::class;
    }

    public function getDropdownData(): array
    {
        return [
            'departments' => Department::active()->select('id', 'department_name')->get(),
        ];
    }
}