<?php

namespace App\Services\Auth;

use App\Models\Auth\Tenant;
use App\Models\Master\Currency;
use App\Models\Master\Country; 
use App\Services\BaseService;

class TenantService extends BaseService
{
    protected array $searchable = ['name', 'code', 'email'];
    protected array $filterable = ['status'];
    protected array $relations  = ['baseCurrency'];

    protected function model(): string
    {
        return Tenant::class;
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::where('is_active', true)->get(['id', 'code', 'name']),
            'countries'  => Country::where('is_active', true)->get(['id', 'country_name']),
        ];
    }
}