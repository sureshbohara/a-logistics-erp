<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobClosure;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class JobClosureService extends BaseService
{
    protected array $filterable = [
        'job_id',
        'finance_verified',
        'operations_verified',
    ];

    protected array $relations = [
        'job',
        'closedBy',
        'approvedBy',
    ];

    protected function model(): string
    {
        return JobClosure::class;
    }

    public function verifyFinance(JobClosure $closure)
    {
        return $closure->update([
            'finance_verified' => true,
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);
    }

    public function verifyOperations(JobClosure $closure)
    {
        return $closure->update([
            'operations_verified' => true,
        ]);
    }
}
