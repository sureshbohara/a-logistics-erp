<?php

namespace App\Services\Transport;

use App\Models\Transport\{Trip, Vehicle, Driver};
use App\Models\Organization\{Branch, Employee};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\{Auth, DB};
use App\Models\Master\NumberSequence;
class TripService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $searchable = ['trip_number', 'origin', 'destination'];
    protected array $filterable = ['status', 'trip_type', 'vehicle_id', 'driver_id', 'branch_id'];
    protected array $relations  = ['vehicle', 'driver', 'helper', 'branch', 'job', 'shipment'];

    protected function model(): string
    {
        return Trip::class;
    }

    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            if (empty($data['trip_number'])) {
                $data['trip_number'] = NumberSequence::generate(
                    Auth::user()->tenant_id,
                    'trip'
                );
            }
            
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            
            return parent::create($data);
        });
    }

    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;

  
            $model = parent::update($model, $data);

            if ($previousStatus !== 'completed' && $model->status === 'completed') {
                $this->recognizeTripRevenue($model);
            } elseif ($previousStatus === 'completed' && $model->status !== 'completed') {
                $this->reverseTransportJournalEntry($model, 'trip_revenue');
            }

            return $model->load($this->relations);
        });
    }

    protected function recognizeTripRevenue(Trip $trip): void
    {
        $revenue = (float) ($trip->total_revenue ?? 0);

        if ($revenue <= 0) {
            return;
        }

        $this->createTransportJournalEntry(
            reference: $trip,
            entryType: 'trip_revenue',
            linesConfig: [
                [
                    'account_key' => 'receivable',
                    'debit'       => $revenue,
                    'credit'      => 0,
                    'description' => "AR — Trip {$trip->trip_number}",
                ],
                [
                    'account_key' => 'transport_revenue',
                    'debit'       => 0,
                    'credit'      => $revenue,
                    'description' => "Revenue — Trip {$trip->trip_number}",
                ],
            ],
            meta: [
                'entry_date'  => optional($trip->actual_end_date)->toDateString() ?? now()->toDateString(),
                'branch_id'   => $trip->branch_id,
                'description' => "Trip revenue recognized: {$trip->trip_number}",
            ]
        );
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
                        'label' => $l->location_code . ' - ' . $l->location_name . ' (' . $countryName . ')',
                    ];
                })->values(),
        ];
    }
}