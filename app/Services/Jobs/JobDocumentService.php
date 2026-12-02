<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobDocument;
use App\Services\BaseService;

class JobDocumentService extends BaseService
{
    protected array $filterable = ['job_id', 'document_type'];
    protected array $relations  = ['job'];

    protected function model(): string
    {
        return JobDocument::class;
    }
}