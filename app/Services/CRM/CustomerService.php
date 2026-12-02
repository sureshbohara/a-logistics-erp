<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Models\Organization\{Country, Currency, Employee};
use App\Models\Master\PaymentTerm;
use App\Services\BaseService;

class CustomerService extends BaseService
{
    protected array $searchable = ['customer_code', 'company_name', 'contact_person', 'email', 'phone'];
    protected array $filterable = ['status', 'customer_type', 'assigned_sales_person_id', 'country_id'];
    protected array $relations  = ['country', 'currency', 'paymentTerm', 'assignedSalesPerson'];

    protected function model(): string
    {
        return Customer::class;
    }

    public function getDropdownData(): array
    {
        return [
            'countries'      => Country::active()->select('id', 'country_name')->get(),
            'currencies'     => Currency::active()->select('id', 'code', 'name')->get(),
            'paymentTerms'   => PaymentTerm::active()->select('id', 'term_name')->get(),
            'salesPeople'    => Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ];
    }

    
}