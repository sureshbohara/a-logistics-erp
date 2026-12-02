<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierContact;
use App\Services\BaseService;

class SupplierContactService extends BaseService
{
    protected array $searchable = ['contact_name', 'email', 'phone'];
    protected array $filterable = ['supplier_id', 'is_primary'];
    protected array $relations  = ['supplier'];

    protected function model(): string
    {
        return SupplierContact::class;
    }
}