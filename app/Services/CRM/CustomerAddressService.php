<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerAddress;
use App\Services\BaseService;

class CustomerAddressService extends BaseService
{
    protected array $filterable = ['customer_id', 'address_type', 'is_default'];
    protected array $relations  = ['customer', 'country'];

    protected function model(): string
    {
        return CustomerAddress::class;
    }
}