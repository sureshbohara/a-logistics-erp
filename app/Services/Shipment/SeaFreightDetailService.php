<?php

namespace App\Services\Shipment;

use App\Models\Shipment\SeaFreightDetail;
use App\Services\BaseService;

class SeaFreightDetailService extends BaseService
{
    protected array $filterable = ['shipment_id'];
    protected array $relations  = ['shipment'];

    protected function model(): string
    {
        return SeaFreightDetail::class;
    }
}