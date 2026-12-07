<?php

namespace App\Services\Finance;

use App\Models\Finance\{Expense, ExpenseItem, JournalEntry, JournalEntryLine};
use App\Models\Jobs\JobCost;
use App\Models\Organization\{Branch, Currency, Department, Employee};
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB, Log};

class ExpenseService extends BaseService 
{
    protected array $searchable = ['expense_number', 'description'];
    protected array $filterable = ['status', 'employee_id', 'category_id', 'job_id'];
    protected array $relations  = ['employee', 'category', 'branch', 'currency', 'job', 'department', 'items'];
    
    protected function model(): string { 
        return Expense::class; 
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            
            $data['expense_number'] = $data['expense_number'] ?? (new Expense())->generateNumber('expense_number');
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            
            $totalAmount = 0;
            if (!empty($items)) {
                foreach ($items as $i => $item) {
                    $itemTotal = (float)($item['quantity'] ?? 1) * (float)($item['unit_price'] ?? 0);
                    $items[$i]['total'] = $itemTotal;
                    $totalAmount += $itemTotal;
                }
            }
            
            $data['amount'] = $totalAmount;
            $data['base_amount'] = $totalAmount * ($data['exchange_rate'] ?? 1);
            
            $expense = parent::create($data);
            
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['created_by'] = Auth::id();
                    $expense->items()->create($item);
                }
            }

            // AUTO JOB COST TRACKING
            if (!empty($data['job_id'])) {
                JobCost::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'job_id' => $data['job_id'],
                    'cost_category' => $data['expense_type'] ?? 'General Expense',
                    'source_module' => 'Expense',
                    'source_record_id' => $expense->id,
                    'source_record_type' => Expense::class,
                    'description' => $data['description'] ?? 'Expense Claim',
                    'amount' => $totalAmount,
                    'currency_id' => $data['currency_id'],
                    'exchange_rate' => $data['exchange_rate'] ?? 1,
                    'base_amount' => $data['base_amount'],
                    'transaction_date' => $data['expense_date'],
                    'status' => 'posted',
                    'created_by' => Auth::id(),
                ]);
            }

            return $expense->load('items', 'employee', 'category', 'currency', 'job');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['updated_by'] = Auth::id();
            
            $totalAmount = 0;
            if (!empty($items)) {
                foreach ($items as $i => $item) {
                    $itemTotal = (float)($item['quantity'] ?? 1) * (float)($item['unit_price'] ?? 0);
                    $items[$i]['total'] = $itemTotal;
                    $totalAmount += $itemTotal;
                }
            }
            
            $data['amount'] = $totalAmount;
            $data['base_amount'] = $totalAmount * ($data['exchange_rate'] ?? 1);
            
            $model->update($data);
            
            $model->items()->delete();
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['updated_by'] = Auth::id();
                    $model->items()->create($item);
                }
            }


            return $model->load('items', 'employee', 'category', 'currency', 'job');
        });
    }

    public function approve(Expense $expense): Expense 
    {
        if ($expense->status !== 'submitted') {
            throw new \Exception("Only submitted expenses can be approved.");
        }

        return DB::transaction(function () use ($expense) {
            $expense->update([
                'status' => 'approved', 
                'approved_by' => Auth::id(), 
                'approved_at' => now()
            ]);

            // AUTO JOURNAL ENTRY ON APPROVAL
            if (!$expense->journal_entry_id) {
                $this->createJournalEntryForExpense($expense);
            }

            return $expense->refresh();
        });
    }

    private function createJournalEntryForExpense(Expense $expense): void
    {
        DB::transaction(function () use ($expense) {
            $tenantId = $expense->tenant_id;
            $cleanExpNum = strtoupper(preg_replace('/[^A-Z0-9]/', '', $expense->expense_number));
            $entryNumber = 'JE-EXP-' . substr($cleanExpNum, 0, 35) . '-' . now()->format('YmdHis');
            $journal = JournalEntry::create([
                'tenant_id' => $tenantId,
                'branch_id' => $expense->branch_id,
                'entry_number' => $entryNumber,
                'entry_date' => $expense->expense_date,
                'reference_type' => 'Expense',
                'reference_id' => $expense->id,
                'description' => "Expense {$expense->expense_number} - {$expense->employee->first_name} {$expense->employee->last_name}",
                'currency_id' => $expense->currency_id,
                'exchange_rate' => $expense->exchange_rate ?? 1,
                'total_debit' => $expense->base_amount,
                'total_credit' => $expense->base_amount,
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
            ]);

            // Debit: Expense Account (From Category or Fallback)
            $expenseAccountId = $expense->category?->expense_account_id ?? 
                \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_type', 'expense')
                ->where('is_active', true)
                ->value('id');

            if ($expenseAccountId) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId,
                    'journal_entry_id' => $journal->id,
                    'account_id' => $expenseAccountId,
                    'debit' => $expense->base_amount,
                    'credit' => 0,
                    'base_debit' => $expense->base_amount,
                    'description' => $expense->description ?? 'Expense Claim',
                ]);
            } else {
                Log::warning("Expense {$expense->expense_number}: No Expense Account found for Journal Entry.");
            }

            // Credit: Employee Payable (Liability) or Cash/Bank
            $payableAccountId = \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_type', 'liability')
                ->where('account_name', 'like', '%Payable%')
                ->value('id') ?? \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'liability')->value('id');

            if ($payableAccountId) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId,
                    'journal_entry_id' => $journal->id,
                    'account_id' => $payableAccountId,
                    'debit' => 0,
                    'credit' => $expense->base_amount,
                    'base_credit' => $expense->base_amount,
                    'description' => "Employee Payable - {$expense->employee->first_name}",
                ]);
            } else {
                Log::warning("Expense {$expense->expense_number}: No Payable Account found for Journal Entry.");
            }

            $expense->update(['journal_entry_id' => $journal->id]);
            Log::info("Successfully created JE {$journal->id} for Expense {$expense->expense_number}");
        });
    }

    public function getDropdownData(): array 
    {
        $tenantId = Auth::user()->tenant_id;
        return [
            'employees' => Employee::active()->where('tenant_id', $tenantId)->select('id', 'first_name', 'last_name')->get()->map(fn($e) => ['value' => (string)$e->id, 'label' => "{$e->first_name} {$e->last_name}"])->values(),
            'categories' => \App\Models\Finance\ExpenseCategory::active()->where('tenant_id', $tenantId)->select('id', 'category_name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->category_name])->values(),
            'branches' => Branch::active()->where('tenant_id', $tenantId)->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => Department::active()->where('tenant_id', $tenantId)->select('id', 'department_name')->get()->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
            'currencies' => \App\Models\Organization\Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'jobs' => Job::active()->where('tenant_id', $tenantId)->select('id', 'job_number')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => $j->job_number])->values(),
        ];
    }
}