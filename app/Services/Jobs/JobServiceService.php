<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobService;
use App\Models\Organization\{Currency, Department};
use App\Models\Master\ChargeCode;
use App\Services\BaseService;

class JobServiceService extends BaseService
{
    protected array $filterable = ['job_id', 'status', 'department_id'];
    protected array $relations  = ['job', 'chargeCode', 'department', 'currency'];

    protected function model(): string
    {
        return JobService::class;
    }

    public function getDropdownData(): array
    {
        return [
            'departments' => Department::active()->select('id', 'department_name')->get(),
            'chargeCodes' => ChargeCode::active()->select('id', 'charge_code', 'charge_name')->get(),
            'currencies'  => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}