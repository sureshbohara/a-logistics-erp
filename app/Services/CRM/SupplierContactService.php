<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierContact;
use App\Services\BaseService;

/**
 * Class SupplierContactService
 *
 * Business logic for supplier contacts.
 *
 * @package App\Services\CRM
 */
class SupplierContactService extends BaseService
{
    /**
     * The attributes that are searchable.
     *
     * @var array<int, string>
     */
    protected array $searchable = [
        'contact_name',
        'email',
        'phone',
    ];

    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'supplier_id',
        'is_primary',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'supplier',
    ];

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return SupplierContact::class;
    }
}