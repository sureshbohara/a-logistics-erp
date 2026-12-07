<?php

namespace App\Services\Jobs;

use App\Models\Jobs\JobRevenue;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class JobRevenueService extends BaseService
{
    protected array $filterable = ['job_id', 'status', 'revenue_type'];
    protected array $relations  = ['job', 'currency'];

    protected function model(): string
    {
        return JobRevenue::class;
    }




    public function recordIfApplicable($invoice, array $totals, array $originalData): void
    {
        if (empty($originalData['job_id'])) {
            return;
        }
        JobRevenue::create([
            'tenant_id' => auth()->user()->tenant_id,
            'job_id' => $originalData['job_id'],
            'revenue_type' => 'Invoice',
            'source_record_id' => $invoice->id,
            'source_record_type' => \App\Models\Finance\Invoice::class,
            'description' => "Invoice {$invoice->invoice_number}",
            'amount' => $totals['total_amount'],
            'currency_id' => $originalData['currency_id'],
            'exchange_rate' => $originalData['exchange_rate'] ?? 1,
            'base_amount' => $totals['total_amount'] * ($originalData['exchange_rate'] ?? 1),
            'transaction_date' => $invoice->invoice_date ?? now(),
            'status' => 'posted',
            'created_by' => auth()->id(),
        ]);
    }


    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}