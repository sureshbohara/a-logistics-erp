<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierDocument;
use App\Services\BaseService;

/**
 * Class SupplierDocumentService
 *
 * Business logic for supplier documents.
 *
 * @package App\Services\CRM
 */
class SupplierDocumentService extends BaseService
{
    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'supplier_id',
        'document_type',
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
        return SupplierDocument::class;
    }
}