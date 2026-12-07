<?php

namespace App\Services\Procurement;

use App\Models\Procurement\ProcurementExpense;
use App\Models\Jobs\JobCost;
use App\Models\Finance\{JournalEntry, JournalEntryLine, ChartOfAccount};
use App\Models\CRM\Supplier;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB, Log};

class ProcurementExpenseService extends BaseService
{
    protected array $searchable = ['expense_type', 'description'];
    protected array $filterable = ['status', 'supplier_id', 'job_id', 'purchase_order_id'];
    protected array $relations  = ['supplier', 'job', 'purchaseOrder', 'currency', 'approvedBy'];

    protected function model(): string { return ProcurementExpense::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            
            $amount = (float) ($data['amount'] ?? 0);
            $exchangeRate = (float) ($data['exchange_rate'] ?? 1);
            $data['base_amount'] = $amount * $exchangeRate;

            return parent::create($data);
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $data['updated_by'] = Auth::id();
            
            if (isset($data['amount']) || isset($data['exchange_rate'])) {
                $amount = (float) ($data['amount'] ?? $model->amount);
                $exchangeRate = (float) ($data['exchange_rate'] ?? $model->exchange_rate);
                $data['base_amount'] = $amount * $exchangeRate;
            }

            $model->update($data);
            return $model->refresh();
        });
    }

    public function approve(ProcurementExpense $expense): ProcurementExpense
    {
        return DB::transaction(function () use ($expense) {
            $expense->update([
                'status'      => 'approved',
                'approved_by' => Auth::id(),
                'approved_at' => now(),
            ]);

            if (!empty($expense->job_id)) {
                JobCost::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'job_id' => $expense->job_id,
                    'cost_category' => $expense->expense_type,
                    'source_module' => 'Procurement Expense',
                    'source_record_id' => $expense->id,
                    'source_record_type' => ProcurementExpense::class,
                    'description' => $expense->description ?? 'Procurement Expense',
                    'amount' => $expense->amount,
                    'currency_id' => $expense->currency_id,
                    'exchange_rate' => $expense->exchange_rate ?? 1,
                    'base_amount' => $expense->base_amount,
                    'transaction_date' => $expense->expense_date,
                    'status' => 'posted',
                    'created_by' => Auth::id(),
                ]);
            }

            if (!$expense->journal_entry_id) {
                $this->createJournalEntryForProcurementExpense($expense);
            }

            return $expense->refresh();
        });
    }

    private function createJournalEntryForProcurementExpense(ProcurementExpense $expense): void
    {
        DB::transaction(function () use ($expense) {
            $tenantId = $expense->tenant_id;
            $cleanExpNum = strtoupper(preg_replace('/[^A-Z0-9]/', '', $expense->id)); 
            $entryNumber = 'JE-PEXP-' . substr($cleanExpNum, 0, 20) . '-' . now()->format('YmdHis');

            $journal = JournalEntry::create([
                'tenant_id' => $tenantId,
                'branch_id' => $expense->purchaseOrder?->branch_id,
                'entry_number' => $entryNumber,
                'entry_date' => $expense->expense_date,
                'reference_type' => 'Procurement Expense',
                'reference_id' => $expense->id,
                'description' => "Procurement Expense: {$expense->expense_type}",
                'currency_id' => $expense->currency_id,
                'exchange_rate' => $expense->exchange_rate ?? 1,
                'total_debit' => $expense->base_amount,
                'total_credit' => $expense->base_amount,
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
            ]);

    
            $expenseAccountCode = config("accounting.procurement.{$expense->expense_type}_expense") ?? config('accounting.procurement.general_expense', 'EXP-GEN');
            $expenseAccount = ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_code', $expenseAccountCode)
                ->where('is_active', true)
                ->first();

            if ($expenseAccount) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 
                    'journal_entry_id' => $journal->id, 
                    'account_id' => $expenseAccount->id,
                    'debit' => $expense->base_amount, 
                    'credit' => 0, 
                    'base_debit' => $expense->base_amount,
                    'description' => $expense->description ?? 'Procurement Expense',
                ]);
            }


            $apAccountCode = config('accounting.procurement.payable', 'LIA-PAYABLE');
            $apAccount = ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_code', $apAccountCode)
                ->where('is_active', true)
                ->first();

            if ($apAccount) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 
                    'journal_entry_id' => $journal->id, 
                    'account_id' => $apAccount->id,
                    'debit' => 0, 
                    'credit' => $expense->base_amount, 
                    'base_credit' => $expense->base_amount,
                    'description' => "AP - {$expense->supplier?->company_name}",
                ]);
            }

            $expense->update(['journal_entry_id' => $journal->id]);
            Log::info("Created JE {$journal->id} for Procurement Expense {$expense->id}");
        });
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;
        
        return [
            'suppliers' => Supplier::active()->where('tenant_id', $tenantId)->select('id', 'supplier_code', 'company_name')->get()->map(fn($s) => ['value' => (string)$s->id, 'label' => "{$s->supplier_code} - {$s->company_name}"])->values(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'jobs' => Job::active()->where('tenant_id', $tenantId)->select('id', 'job_number', 'job_title')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'purchaseOrders' => \App\Models\Procurement\PurchaseOrder::where('tenant_id', $tenantId)->whereIn('status', ['approved', 'sent', 'partial_received'])->with('supplier')->select('id', 'po_number', 'supplier_id')->get()->map(fn($po) => ['value' => (string)$po->id, 'label' => "{$po->po_number} - " . ($po->supplier?->company_name ?? 'Unknown Supplier')])->values(),
        ];
    }
}