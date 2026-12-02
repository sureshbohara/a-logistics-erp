<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentRoute;
use App\Models\CRM\Supplier;
use App\Models\Master\Location;
use App\Services\BaseService;

class ShipmentRouteService extends BaseService
{
    protected array $filterable = ['shipment_id', 'transport_mode'];
    protected array $relations  = ['shipment', 'originLocation', 'destinationLocation', 'carrier'];

    protected function model(): string
    {
        return ShipmentRoute::class;
    }

    public function getDropdownData(): array
    {
        return [
            'locations' => Location::active()->select('id', 'location_code', 'location_name')->get(),
            'carriers'  => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
        ];
    }
}