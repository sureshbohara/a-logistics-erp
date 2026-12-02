<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobRevenue;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class JobRevenueService extends BaseService
{
    protected array $filterable = ['job_id', 'status', 'revenue_type'];
    protected array $relations  = ['job', 'currency'];

    protected function model(): string
    {
        return JobRevenue::class;
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}