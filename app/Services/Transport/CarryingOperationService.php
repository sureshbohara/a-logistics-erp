<?php

namespace App\Services\Transport;

use App\Models\Transport\{CarryingOperation, Vehicle};
use App\Models\Organization\{Branch, Department};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Services\BaseService;

class CarryingOperationService extends BaseService
{
    protected array $searchable = ['carrying_number', 'cargo_description', 'origin', 'destination'];
    protected array $filterable = ['status', 'operation_type', 'branch_id', 'job_id'];
    protected array $relations  = ['branch', 'job', 'shipment', 'team', 'vehicle'];

    protected function model(): string
    {
        return CarryingOperation::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['carrying_number'] = $data['carrying_number'] ?? (new CarryingOperation())->generateNumber('carrying_number');
        return parent::create($data);
    }

    public function getDropdownData(): array
    {
        return [
            'branches'    => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => Department::active()->select('id', 'department_name')->get()
                ->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
            'vehicles'    => Vehicle::active()->select('id', 'vehicle_number')->get()
                ->map(fn($v) => ['value' => (string)$v->id, 'label' => $v->vehicle_number])->values(),
            'jobs'        => Job::active()->select('id', 'job_number', 'job_title')->get()
                ->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'shipments'   => Shipment::select('id', 'shipment_number')->get()
                ->map(fn($s) => ['value' => (string)$s->id, 'label' => $s->shipment_number])->values(),
            
    
            'locations'   => \App\Models\Master\Location::active()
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