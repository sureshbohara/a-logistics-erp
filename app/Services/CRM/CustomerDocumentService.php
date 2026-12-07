<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerDocument;
use App\Services\BaseService;

/**
 * Class CustomerDocumentService
 *
 * Business logic for customer documents.
 *
 * @package App\Services\CRM
 */
class CustomerDocumentService extends BaseService
{
    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'customer_id',
        'document_type',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'customer',
    ];

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return CustomerDocument::class;
    }
}