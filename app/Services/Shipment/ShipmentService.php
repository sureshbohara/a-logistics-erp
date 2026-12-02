<?php

namespace App\Services\Shipment;

use App\Models\Shipment\Shipment;
use App\Models\Jobs\Job;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Country, Currency};
use App\Models\Master\Location;
use App\Services\BaseService;

class ShipmentService extends BaseService
{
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

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['shipment_number'] = $data['shipment_number'] ?? (new Shipment())->generateNumber('shipment_number');
        return parent::create($data);
    }

    public function getDropdownData(): array
    {
        return [
            'jobs' => Job::query()->select('id', 'job_number', 'job_title')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'customers' => Customer::active()->select('id', 'customer_code', 'company_name', 'contact_person')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->company_name ?? $c->contact_person ?? $c->customer_code])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'countries' => Country::active()->select('id', 'country_name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->country_name])->values(),
            'locations' => Location::active()->select('id', 'location_code', 'location_name')->get()->map(fn($l) => ['value' => (string)$l->id, 'label' => "{$l->location_code} - {$l->location_name}"])->values(),
        ];
    }
}