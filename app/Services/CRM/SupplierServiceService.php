<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierService;
use App\Models\Organization\Country;
use App\Services\BaseService;

/**
 * Class SupplierServiceService
 *
 * Business logic for supplier services.
 *
 * @package App\Services\CRM
 */
class SupplierServiceService extends BaseService
{
    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'supplier_id',
        'service_type',
        'is_active',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'supplier',
        'country',
    ];

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return SupplierService::class;
    }

    /**
     * Get dropdown data for supplier service forms.
     *
     * @return array<string, mixed>
     */
    public function getDropdownData(): array
    {
        return [
            'countries' => Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->country_name,
                ])
                ->values(),
        ];
    }
}