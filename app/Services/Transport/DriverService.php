<?php

namespace App\Services\Transport;

use App\Models\Transport\Driver;
use App\Models\Organization\Employee;
use App\Services\BaseService;

class DriverService extends BaseService
{
    protected array $searchable = ['driver_code', 'driver_name', 'phone', 'license_number'];
    protected array $filterable = ['status', 'employment_type'];
    protected array $relations  = ['employee'];

    protected function model(): string
    {
        return Driver::class;
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get()
                ->map(fn($e) => ['value' => (string)$e->id, 'label' => "{$e->first_name} {$e->last_name}"])->values(),
        ];
    }
}