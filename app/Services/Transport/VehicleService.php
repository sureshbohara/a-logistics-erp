<?php

namespace App\Services\Transport;

use App\Models\Transport\Vehicle;
use App\Models\Organization\Branch;
use App\Services\BaseService;

class VehicleService extends BaseService
{
    protected array $searchable = ['vehicle_number', 'vehicle_type', 'brand', 'model'];
    protected array $filterable = ['status', 'vehicle_type', 'branch_id', 'ownership_type'];
    protected array $relations  = ['branch'];

    protected function model(): string
    {
        return Vehicle::class;
    }

    public function getDropdownData(): array
    {
        return [
            'branches' => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
        ];
    }
}