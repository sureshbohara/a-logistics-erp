<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentContainer;
use App\Services\BaseService;

class ShipmentContainerService extends BaseService
{
    protected array $filterable = ['shipment_id', 'status', 'container_type'];
    protected array $relations  = ['shipment', 'packages'];

    protected function model(): string
    {
        return ShipmentContainer::class;
    }
}