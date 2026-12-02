<?php

namespace App\Services\Shipment;

use App\Models\Shipment\AirFreightDetail;
use App\Services\BaseService;

class AirFreightDetailService extends BaseService
{
    protected array $filterable = ['shipment_id'];
    protected array $relations  = ['shipment'];

    protected function model(): string
    {
        return AirFreightDetail::class;
    }
}