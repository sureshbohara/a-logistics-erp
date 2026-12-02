<?php

namespace App\Services\Procurement;

use App\Models\Procurement\ProcurementExpense;
use App\Models\CRM\Supplier;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class ProcurementExpenseService extends BaseService
{
    protected array $searchable = ['expense_type', 'description'];
    protected array $filterable = ['status', 'supplier_id', 'job_id', 'purchase_order_id'];
    protected array $relations  = ['supplier', 'job', 'purchaseOrder', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return ProcurementExpense::class;
    }

    public function approve(ProcurementExpense $expense): ProcurementExpense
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
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get(),
            'jobs'      => Job::active()->select('id', 'job_number', 'job_title')->get(),
        ];
    }
}