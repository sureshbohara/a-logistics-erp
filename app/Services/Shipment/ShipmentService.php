<?php

namespace App\Services\Shipment;

use App\Models\Shipment\Shipment;
use App\Models\Jobs\Job;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Country, Currency};
use App\Models\Master\Location;
use App\Services\BaseService;
use App\Services\Shipment\Concerns\CreatesShipmentJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class ShipmentService extends BaseService
{
    use CreatesShipmentJournalEntry;

    protected array $searchable = ['shipment_number', 'shipper_name', 'consignee_name'];
    protected array $filterable = ['status', 'shipment_mode', 'customer_id', 'job_id', 'branch_id'];

    protected array $relations  = [
        'customer', 'job', 'branch', 'currency',
        'originLocation', 'destinationLocation'
    ];

    protected function model(): string
    {
        return Shipment::class;
    }

    public function create(array $data): Model
    {
        $data['shipment_number'] = $data['shipment_number'] ?? (new Shipment())->generateNumber('shipment_number');
        $data['total_packages'] = !empty($data['total_packages']) ? (int) $data['total_packages'] : 0;
        $data['gross_weight']   = !empty($data['gross_weight']) ? (float) $data['gross_weight'] : 0;
        return parent::create($data);
    }



  
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;

            $model = parent::update($model, $data);

            if ($previousStatus !== 'delivered' && $model->status === 'delivered') {
                $this->recognizeShipmentRevenue($model);
            }

            if ($previousStatus === 'delivered' && $model->status !== 'delivered') {
                $this->reverseShipmentJournalEntry($model, 'shipment_revenue');
            }

            return $model;
        });
    }


    protected function recognizeShipmentRevenue(Shipment $shipment): void
    {
        $revenue = (float) ($shipment->invoice?->total_amount ?? 0);

        if ($revenue <= 0) {
            return;
        }

        $this->createShipmentJournalEntry(
            reference: $shipment,
            entryType: 'shipment_revenue',
            linesConfig: [
                [
                    'account_key' => 'receivable',
                    'debit'       => $revenue,
                    'credit'      => 0,
                    'description' => "AR — Shipment {$shipment->shipment_number}",
                ],
                [
                    'account_key' => 'transport_revenue',
                    'debit'       => 0,
                    'credit'      => $revenue,
                    'description' => "Revenue — Shipment {$shipment->shipment_number}",
                ],
            ],
            meta: [
                'entry_date'    => optional($shipment->actual_arrival)->toDateString() ?? now()->toDateString(),
                'currency_id'   => $shipment->currency_id,
                'exchange_rate' => 1,
                'branch_id'     => $shipment->branch_id,
                'description'   => "Shipment revenue recognized: {$shipment->shipment_number}",
            ]
        );
    }

   public function getDropdownData(): array
    {
        return [
            'jobs' => Job::query()
                ->select('id', 'job_number', 'job_title')
                ->get()
                ->map(fn($j) => [
                    'value' => (string) $j->id,
                    'label' => "{$j->job_number} - {$j->job_title}",
                ])->values(),

            'customers' => Customer::active()
                ->select('id', 'customer_code', 'company_name', 'contact_person')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->company_name ?? $c->contact_person ?? $c->customer_code,
                ])->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => [
                    'value' => (string) $b->id,
                    'label' => $b->branch_name,
                ])->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'id'    => (string) $c->id,
                    'value' => (string) $c->id,
                    'code'  => $c->code,
                    'name'  => $c->name,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),

            'countries' => Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->country_name,
                ])->values(),

            'locations' => Location::active()
                ->select('id', 'location_code', 'location_name')
                ->get()
                ->map(fn($l) => [
                    'value'         => (string) $l->id,
                    'label'         => "{$l->location_code} - {$l->location_name}",
                    'location_name' => $l->location_name,
                    'location_code' => $l->location_code,
                ])->values(),
        ];
    }
}