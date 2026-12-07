<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Models\CRM\Lead;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;


class LeadService extends BaseService
{
  
    protected array $searchable = [
        'name',
        'company_name',
        'email',
        'phone',
    ];

   
    protected array $filterable = [
        'status',
        'source',
        'assigned_to',
        'branch_id',
    ];

  
    protected array $relations = [
        'branch',
        'currency',
        'assignedTo',
    ];

    protected function model(): string
    {
        return Lead::class;
    }

 
    public function updateStatus(Model $model, mixed $statusValue): Model
    {
        $model->update(['status' => $statusValue]);
        return $model->refresh();
    }

  
    public function convert(Lead $lead): Customer
    {
        return DB::transaction(function () use ($lead) {
            $count = Customer::where('tenant_id', $lead->tenant_id)->count() + 1;

            $customer = Customer::create([
                'tenant_id'                => $lead->tenant_id,
                'customer_code'            => 'CUS-' . str_pad($count, 5, '0', STR_PAD_LEFT),
                'customer_type'            => 'corporate',
                'company_name'             => $lead->company_name ?? $lead->name,
                'contact_person'           => $lead->name,
                'email'                    => $lead->email,
                'phone'                    => $lead->phone,
                'currency_id'              => $lead->currency_id,
                'assigned_sales_person_id' => $lead->assigned_to,
                'status'                   => 'active',
                'notes'                    => $lead->notes,
            ]);

            $lead->update([
                'status'                   => 'won',
                'converted_at'             => now(),
                'converted_to_customer_id' => $customer->id,
            ]);

            return $customer;
        });
    }

   
    public function getDropdownData(): array
    {
        return [
            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => [
                    'value' => (string) $b->id,
                    'label' => $b->branch_name,
                ])
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])
                ->values(),

            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn($e) => [
                    'value' => (string) $e->id,
                    'label' => "{$e->first_name} {$e->last_name}",
                ])
                ->values(),
        ];
    }
}