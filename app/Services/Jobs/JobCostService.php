<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobCost;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class JobCostService extends BaseService
{
    protected array $filterable = [
        'job_id',
        'status',
        'cost_category',
    ];

    protected array $relations = [
        'job',
        'currency',
    ];

    protected function model(): string
    {
        return JobCost::class;
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get(),
        ];
    }
}
