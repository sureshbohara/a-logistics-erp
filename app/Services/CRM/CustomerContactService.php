<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerContact;
use App\Services\BaseService;


class CustomerContactService extends BaseService
{
  
    protected array $searchable = [
        'contact_name',
        'email',
        'phone',
    ];

  
    protected array $filterable = [
        'customer_id',
        'is_primary',
        'is_active',
    ];

  
    protected array $relations = [
        'customer',
    ];

   
    protected function model(): string
    {
        return CustomerContact::class;
    }
}