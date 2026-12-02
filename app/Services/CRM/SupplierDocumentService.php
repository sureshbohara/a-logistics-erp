<?php

namespace App\Services\CRM;

use App\Models\CRM\SupplierDocument;
use App\Services\BaseService;

class SupplierDocumentService extends BaseService
{
    protected array $filterable = ['supplier_id', 'document_type'];
    protected array $relations  = ['supplier'];

    protected function model(): string
    {
        return SupplierDocument::class;
    }
}