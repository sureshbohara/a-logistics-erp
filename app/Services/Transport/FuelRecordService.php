<?php

namespace App\Services\Transport;

use App\Models\Transport\{FuelRecord, Vehicle, Driver, Trip};
use App\Models\Organization\Currency;
use App\Services\BaseService;

class FuelRecordService extends BaseService
{
    protected array $filterable = ['vehicle_id', 'trip_id', 'driver_id', 'fuel_type'];
    protected array $relations  = ['vehicle', 'trip', 'driver', 'currency'];
    protected string $defaultSort = 'fuel_date';

    protected function model(): string
    {
        return FuelRecord::class;
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles'   => Vehicle::active()->select('id', 'vehicle_number')->get()
                ->map(fn($v) => ['value' => (string)$v->id, 'label' => $v->vehicle_number])->values(),
            'drivers'    => Driver::active()->select('id', 'driver_name')->get()
                ->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->driver_name])->values(),
            'trips'      => Trip::select('id', 'trip_number')->get()
                ->map(fn($t) => ['value' => (string)$t->id, 'label' => $t->trip_number])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
        ];
    }
}