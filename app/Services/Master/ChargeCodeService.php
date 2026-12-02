<?php

namespace App\Services\Master;

use App\Models\Master\{ChargeCode, TaxRate};
use App\Models\Organization\{Department, Currency};
use App\Models\Finance\ChartOfAccount;
use App\Services\BaseService;

class ChargeCodeService extends BaseService
{
    protected array $searchable = ['charge_code', 'charge_name'];
    protected array $filterable = ['is_active', 'charge_type', 'department_id'];
    protected array $relations  = ['department', 'currency', 'tax'];

    protected function model(): string
    {
        return ChargeCode::class;
    }

    public function getDropdownData(): array
    {
        return [
            'departments' => Department::active()->select('id', 'department_name')->get(),
            'currencies'  => Currency::active()->select('id', 'code', 'name')->get(),
            'taxRates'    => TaxRate::active()->select('id', 'tax_name', 'rate')->get(),
            'accounts'    => ChartOfAccount::active()->select('id', 'account_code', 'account_name')->get(),
        ];
    }
}