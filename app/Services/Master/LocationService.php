<?php

namespace App\Services\Master;

use App\Models\Master\Location;
use App\Models\Organization\Country;
use App\Services\BaseService;

class LocationService extends BaseService
{
    protected array $searchable = ['location_code', 'location_name', 'city'];
    protected array $filterable = ['is_active', 'location_type', 'country_id'];
    protected array $relations  = ['country'];

    protected function model(): string
    {
        return Location::class;
    }

    public function getDropdownData(): array
    {
        return [
            'countries' => Country::active()->select('id', 'country_name')->get(),
        ];
    }
}