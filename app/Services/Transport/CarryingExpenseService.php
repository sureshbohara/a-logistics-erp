<?php

namespace App\Services\Transport;

use App\Models\Transport\CarryingExpense;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;

class CarryingExpenseService extends BaseService
{
    protected array $filterable = ['carrying_operation_id', 'job_id', 'expense_type'];
    protected array $relations  = ['carryingOperation', 'job', 'currency'];

    protected function model(): string
    {
        return CarryingExpense::class;
    }

    public function getDropdownData(): array
    {
        return [
            'jobs'       => Job::active()->select('id', 'job_number', 'job_title')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}