<?php

namespace App\Services\CRM;

use App\Models\CRM\{Lead, Customer};
use App\Models\Organization\{Branch, Currency, Employee};
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class LeadService extends BaseService
{
    protected array $searchable = ['name', 'company_name', 'email', 'phone'];
    protected array $filterable = ['status', 'source', 'assigned_to', 'branch_id'];
    protected array $relations  = ['branch', 'currency', 'assignedTo'];

    protected function model(): string
    {
        return Lead::class;
    }

    public function convert(Lead $lead): Customer
    {
        return DB::transaction(function () use ($lead) {
            $customer = Customer::create([
                'tenant_id'                => $lead->tenant_id,
                'customer_code'            => 'CUS-' . strtoupper(\Illuminate\Support\Str::random(6)),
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
            'branches'  => Branch::active()->select('id', 'branch_name')->get(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get(),
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ];
    }


    
}