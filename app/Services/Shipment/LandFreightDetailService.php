<?php

namespace App\Services\Shipment;

use App\Models\Shipment\LandFreightDetail;
use App\Services\BaseService;

class LandFreightDetailService extends BaseService
{
    protected array $filterable = ['shipment_id'];
    protected array $relations  = ['shipment'];

    protected function model(): string
    {
        return LandFreightDetail::class;
    }
}