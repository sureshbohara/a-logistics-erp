<?php

namespace App\Services\Master;

use App\Models\Master\HsCode;
use App\Models\Organization\Country;
use App\Services\BaseService;

class HsCodeService extends BaseService
{
    protected array $searchable = ['hs_code', 'description'];
    protected array $filterable = ['is_active', 'country_id'];
    protected array $relations  = ['country'];

    protected function model(): string
    {
        return HsCode::class;
    }

    public function getDropdownData(): array
    {
        return [
            'countries' => Country::active()->select('id', 'country_name')->get(),
        ];
    }
}