<?php

namespace App\Services\Transport;

use App\Models\Transport\TransportationExpense;
use App\Models\Jobs\Job;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class TransportationExpenseService extends BaseService
{
    protected array $searchable = ['expense_type', 'description'];
    protected array $filterable = ['status', 'job_id', 'expense_type'];
    protected array $relations  = ['job', 'trip', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return TransportationExpense::class;
    }

    public function approve(TransportationExpense $expense): TransportationExpense
    {
        $expense->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);
        return $expense->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'jobs'       => Job::active()->select('id', 'job_number', 'job_title')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}