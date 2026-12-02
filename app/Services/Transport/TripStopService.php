<?php

namespace App\Services\Transport;

use App\Models\Transport\TripStop;
use App\Services\BaseService;

class TripStopService extends BaseService
{
    protected array $filterable = ['trip_id', 'stop_type', 'status'];
    protected array $relations  = ['trip'];

    protected function model(): string
    {
        return TripStop::class;
    }
}