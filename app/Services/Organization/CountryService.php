<?php

namespace App\Services\Organization;

use App\Models\Organization\Country;
use App\Services\BaseService;

class CountryService extends BaseService
{
    protected array $searchable = ['country_code', 'country_name'];
    protected array $filterable = ['is_active'];

    protected function model(): string
    {
        return Country::class;
    }
}