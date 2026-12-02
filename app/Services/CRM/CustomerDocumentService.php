<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerDocument;
use App\Services\BaseService;

class CustomerDocumentService extends BaseService
{
    protected array $filterable = ['customer_id', 'document_type'];
    protected array $relations  = ['customer'];

    protected function model(): string
    {
        return CustomerDocument::class;
    }
}