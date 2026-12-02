<?php

namespace App\Services\Transport;

use App\Models\Transport\{VehicleAssignment, Vehicle, Driver, Trip};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class VehicleAssignmentService extends BaseService
{
    protected array $filterable = ['status', 'vehicle_id', 'driver_id', 'trip_id'];
    protected array $relations  = ['vehicle', 'driver', 'trip', 'assignedBy'];

    protected function model(): string
    {
        return VehicleAssignment::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['assigned_by'] = Auth::id();
        return parent::create($data);
    }

    public function release(VehicleAssignment $assignment): VehicleAssignment
    {
        $assignment->update([
            'status'      => 'released',
            'released_at' => now(),
        ]);
        return $assignment->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles' => Vehicle::active()->select('id', 'vehicle_number')->get(),
            'drivers'  => Driver::active()->select('id', 'driver_name')->get(),
            'trips'    => Trip::select('id', 'trip_number')->get(),
        ];
    }
}