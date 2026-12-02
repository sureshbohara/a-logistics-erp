<?php

namespace App\Services\HR;

use App\Models\HR\SalaryComponent;
use App\Services\BaseService;

class SalaryComponentService extends BaseService
{
    protected array $searchable = ['component_code', 'component_name'];
    protected array $filterable = ['is_active', 'component_type'];

    protected function model(): string
    {
        return SalaryComponent::class;
    }
}