<?php

namespace App\Services\Shipment;

use App\Models\Shipment\FreightRate;
use App\Models\CRM\Supplier;
use App\Models\Organization\Currency;
use App\Models\Master\Location;
use App\Services\BaseService;

class FreightRateService extends BaseService
{
    protected array $filterable = ['is_active', 'shipment_mode', 'supplier_id'];
    protected array $relations  = ['supplier', 'originLocation', 'destinationLocation', 'currency'];
    protected string $defaultSort = 'valid_from';

    protected function model(): string
    {
        return FreightRate::class;
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get(),
            'locations' => Location::active()->select('id', 'location_code', 'location_name')->get(),
        ];
    }
}