<?php

namespace App\Services\CRM;

use App\Models\CRM\Supplier;
use App\Models\Organization\{Country, Currency};
use App\Models\Master\PaymentTerm;
use App\Services\BaseService;

class SupplierService extends BaseService
{
    protected array $searchable = ['supplier_code', 'company_name', 'contact_person', 'email', 'phone'];
    protected array $filterable = ['status', 'supplier_type', 'country_id'];
    protected array $relations  = ['country', 'currency', 'paymentTerm'];

    protected function model(): string
    {
        return Supplier::class;
    }

    public function getDropdownData(): array
    {
        return [
            'countries'    => Country::active()->select('id', 'country_name')->get(),
            'currencies'   => Currency::active()->select('id', 'code', 'name')->get(),
            'paymentTerms' => PaymentTerm::active()->select('id', 'term_name')->get(),
        ];
    }
}