<?php

namespace App\Services\Transport;

use App\Models\Transport\{Trip, Vehicle, Driver};
use App\Models\Organization\{Branch, Employee};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Services\BaseService;

class TripService extends BaseService
{
    protected array $searchable = ['trip_number', 'origin', 'destination'];
    protected array $filterable = ['status', 'trip_type', 'vehicle_id', 'driver_id', 'branch_id'];
    protected array $relations  = ['vehicle', 'driver', 'helper', 'branch', 'job', 'shipment'];

    protected function model(): string
    {
        return Trip::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['trip_number'] = $data['trip_number'] ?? (new Trip())->generateNumber('trip_number');
        return parent::create($data);
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles'  => Vehicle::active()->select('id', 'vehicle_number')->get()
                ->map(fn($v) => ['value' => (string)$v->id, 'label' => $v->vehicle_number])->values(),
            'drivers'   => Driver::active()->select('id', 'driver_name')->get()
                ->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->driver_name])->values(),
            'helpers'   => Employee::active()->select('id', 'first_name', 'last_name')->get()
                ->map(fn($h) => ['value' => (string)$h->id, 'label' => "{$h->first_name} {$h->last_name}"])->values(),
            'branches'  => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'jobs'      => Job::active()->select('id', 'job_number', 'job_title')->get()
                ->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'shipments' => Shipment::select('id', 'shipment_number')->get()
                ->map(fn($s) => ['value' => (string)$s->id, 'label' => $s->shipment_number])->values(),
            
         
            'locations' => \App\Models\Master\Location::active()
                ->with('country')
                ->get()
                ->map(function ($l) {
                    $countryName = $l->country ? $l->country->country_name : 'Unknown';
                    return [
                        'value' => $l->location_name,
                        'label' => $l->location_code . ' - ' . $l->location_name . ' (' . $countryName . ')'
                    ];
                })->values(),
        ];
    }
}