<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsDocument;
use App\Services\BaseService;

class CustomsDocumentService extends BaseService
{
    protected array $filterable = ['customs_case_id', 'document_type', 'verification_status'];
    protected array $relations  = ['customsCase', 'verifiedBy'];

    protected function model(): string
    {
        return CustomsDocument::class;
    }
}