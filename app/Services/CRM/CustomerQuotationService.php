<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerQuotation;
use App\Models\CRM\Lead;
use App\Models\CRM\Customer;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\Organization\Employee;
use App\Models\Master\ChargeCode;
use App\Models\Master\Location;
use App\Models\Master\PaymentTerm;
use App\Models\Master\TaxRate;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;


class CustomerQuotationService extends BaseService
{
    protected array $searchable = [
        'quotation_number',
    ];

    protected array $filterable = [
        'status',
        'customer_id',
        'sales_person_id',
    ];

    protected array $relations = [
        'customer',
        'branch',
        'currency',
        'salesPerson',
        'originLocation',
        'destinationLocation',
    ];

    protected function model(): string
    {
        return CustomerQuotation::class;
    }

    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['quotation_number'] = $data['quotation_number']
                ?? (new CustomerQuotation())->generateNumber('quotation_number', 'QUO');

            $quotation = parent::create($data);

            if (!empty($items)) {
                $quotation->items()->createMany($items);
                $quotation->recalculateTotals();
            }

            return $quotation->load('items');
        });
    }

    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? null;
            unset($data['items']);

            $quotation = parent::update($model, $data);

            if ($items !== null) {
                $quotation->items()->delete();

                if (!empty($items)) {
                    $quotation->items()->createMany($items);
                }

                $quotation->recalculateTotals();
            }

            return $quotation->load('items');
        });
    }

    public function updateStatus(Model $model, mixed $statusValue): Model
    {
        $model->update(['status' => $statusValue]);
        return $model->refresh();
    }

    public function convertToJob(CustomerQuotation $quotation): Job
    {
        return DB::transaction(function () use ($quotation) {
            $job = Job::create([
                'tenant_id'             => $quotation->tenant_id,
                'branch_id'             => $quotation->branch_id,
                'job_number'            => (new Job())->generateNumber('job_number', 'JOB'),
                'customer_id'           => $quotation->customer_id,
                'customer_quotation_id' => $quotation->id,
                'service_type'          => $quotation->service_type,
                'job_title'             => "Job from quotation {$quotation->quotation_number}",
                'description'           => $quotation->cargo_description,
                'shipment_mode'         => $quotation->shipment_mode,
                'currency_id'           => $quotation->currency_id,
                'estimated_revenue'     => $quotation->total_amount,
                'job_date'              => now()->toDateString(),
                'status'                => 'open',
            ]);

            $quotation->update([
                'status'           => 'converted',
                'converted_job_id' => $job->id,
            ]);

            return $job;
        });
    }

 
    public function getDropdownData(): array
    {
        return [
            'customers' => Customer::active()
                ->select('id', 'customer_code', 'company_name', 'contact_person')
                ->get()
                ->map(fn($c) => [
                    'id'    => (string) $c->id,
                    'value' => (string) $c->id,
                    'label' => $c->company_name ?? $c->contact_person ?? $c->customer_code,
                ])
                ->values(),

            'leads' => Lead::active()
                ->select('id', 'name', 'company_name')
                ->get()
                ->map(fn($l) => [
                    'id'    => (string) $l->id,
                    'value' => (string) $l->id,
                    'label' => $l->company_name ? "{$l->name} ({$l->company_name})" : $l->name,
                ])
                ->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => [
                    'id'    => (string) $b->id,
                    'value' => (string) $b->id,
                    'label' => $b->branch_name,
                ])
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'id'    => (string) $c->id,
                    'value' => (string) $c->id,
                    'code'  => $c->code,
                    'name'  => $c->name,
                    'label' => "{$c->code} - {$c->name}",
                ])
                ->values(),

            'paymentTerms' => PaymentTerm::active()
                ->select('id', 'term_name')
                ->get()
                ->map(fn($p) => [
                    'id'    => (string) $p->id,
                    'value' => (string) $p->id,
                    'label' => $p->term_name,
                ])
                ->values(),

            'salesPeople' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn($e) => [
                    'id'    => (string) $e->id,
                    'value' => (string) $e->id,
                    'label' => "{$e->first_name} {$e->last_name}",
                ])
                ->values(),

            'locations' => Location::active()
                ->select('id', 'location_code', 'location_name')
                ->get()
                ->map(fn($l) => [
                    'id'            => (string) $l->id,
                    'value'         => (string) $l->id,
                    'location_code' => $l->location_code,
                    'location_name' => $l->location_name,
                    'label'         => "{$l->location_code} - {$l->location_name}",
                ])
                ->values(),

         
            'chargeCodes' => ChargeCode::where('is_active', true)
                ->select('id', 'charge_code', 'charge_name', 'default_price')
                ->orderBy('charge_code')
                ->get()
                ->map(fn($c) => [
                    'id'            => (string) $c->id,
                    'charge_code'   => $c->charge_code,
                    'charge_name'   => $c->charge_name,
                    'default_price' => (float) $c->default_price,
                    'value'         => (string) $c->id,
                    'label'         => "{$c->charge_code} - {$c->charge_name}",
                    'price'         => (float) $c->default_price,
                ])
                ->values(),

            'taxRates' => TaxRate::where('is_active', true)
                ->select('id', 'tax_name', 'rate')
                ->orderBy('tax_name')
                ->get()
                ->map(fn($t) => [
                    'id'       => (string) $t->id,
                    'tax_name' => $t->tax_name,
                    'rate'     => (float) $t->rate,
                    'value'    => (string) $t->id,
                    'label'    => "{$t->tax_name} ({$t->rate}%)",
                ])
                ->values(),
        ];
    }
}