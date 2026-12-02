<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobNote;
use App\Services\BaseService;

class JobNoteService extends BaseService
{
    protected array $filterable = ['job_id', 'note_type', 'is_internal'];
    protected array $relations  = ['job', 'employee'];

    protected function model(): string
    {
        return JobNote::class;
    }
}