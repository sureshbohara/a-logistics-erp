<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerAddress;
use App\Services\BaseService;

/**
 * Class CustomerAddressService
 *
 * Business logic for customer addresses.
 *
 * @package App\Services\CRM
 */
class CustomerAddressService extends BaseService
{
    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'customer_id',
        'address_type',
        'is_default',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'customer',
        'country',
    ];

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return CustomerAddress::class;
    }
}