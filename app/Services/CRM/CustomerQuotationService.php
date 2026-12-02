<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerQuotation;
use App\Models\Organization\{Branch, Currency, Employee};
use App\Models\Master\{Location, PaymentTerm};
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
class CustomerQuotationService extends BaseService
{
    protected array $searchable = ['quotation_number'];
    protected array $filterable = ['status', 'customer_id', 'sales_person_id'];
    protected array $relations = [
        'customer', 
        'branch', 
        'currency', 
        'salesPerson',
        'originLocation',
        'destinationLocation'
    ];

    protected function model(): string
    {
        return CustomerQuotation::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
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

    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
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

    public function getDropdownData(): array
    {
        return [
            'customers'    => \App\Models\CRM\Customer::active()->select('id', 'customer_code', 'company_name', 'contact_person')->get(),
            'leads'        => \App\Models\CRM\Lead::active()->select('id', 'name', 'company_name')->get(),
            'branches'     => Branch::active()->select('id', 'branch_name')->get(),
            'currencies'   => Currency::active()->select('id', 'code', 'name')->get(),
            'paymentTerms' => PaymentTerm::active()->select('id', 'term_name')->get(),
            'salesPeople'  => Employee::active()->select('id', 'first_name', 'last_name')->get(),
            'locations'    => Location::active()->select('id', 'location_code', 'location_name')->get(),
            'chargeCodes'  => \App\Models\Master\ChargeCode::active()->select('id', 'charge_code', 'charge_name', 'default_price')->get(),
            'taxRates'     => \App\Models\Master\TaxRate::active()->select('id', 'tax_name', 'rate')->get(),
        ];
    }

    public function convertToJob(CustomerQuotation $quotation): \App\Models\Jobs\Job
    {
        return DB::transaction(function () use ($quotation) {
            $job = \App\Models\Jobs\Job::create([
                'tenant_id'              => $quotation->tenant_id,
                'branch_id'              => $quotation->branch_id,
                'job_number'             => (new \App\Models\Jobs\Job())->generateNumber('job_number', 'JOB'),
                'customer_id'            => $quotation->customer_id,
                'customer_quotation_id'  => $quotation->id,
                'service_type'           => $quotation->service_type,
                'job_title'              => "Job from quotation {$quotation->quotation_number}",
                'description'            => $quotation->cargo_description,
                'shipment_mode'          => $quotation->shipment_mode,
                'currency_id'            => $quotation->currency_id,
                'estimated_revenue'      => $quotation->total_amount,
                'job_date'               => now()->toDateString(),
                'status'                 => 'open',
            ]);

            $quotation->update([
                'status'           => 'converted',
                'converted_job_id' => $job->id,
            ]);

            return $job;
        });
    }
}