<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierService;
use App\Models\Organization\Country;
use App\Services\BaseService;

class SupplierServiceService extends BaseService
{
    protected array $filterable = ['supplier_id', 'service_type', 'is_active'];
    protected array $relations  = ['supplier', 'country'];

    protected function model(): string
    {
        return SupplierService::class;
    }

    public function getDropdownData(): array
    {
        return [
            'countries' => Country::active()->select('id', 'country_name')->get(),
        ];
    }
}