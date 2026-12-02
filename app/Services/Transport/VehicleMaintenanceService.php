<?php

namespace App\Services\Transport;

use App\Models\Transport\{VehicleMaintenance, Vehicle};
use App\Models\Organization\Currency;
use App\Services\BaseService;

class VehicleMaintenanceService extends BaseService
{
    protected array $filterable = ['vehicle_id', 'status', 'maintenance_type'];
    protected array $relations  = ['vehicle', 'currency'];
    protected string $defaultSort = 'maintenance_date';

    protected function model(): string
    {
        return VehicleMaintenance::class;
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles'   => Vehicle::active()->select('id', 'vehicle_number')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}