<?php

namespace App\Services\Finance;

use App\Models\Finance\JournalEntry;
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\ValidationException;

class JournalEntryService extends BaseService 
{
    protected array $searchable = ['entry_number', 'description'];
    protected array $filterable = ['status', 'branch_id', 'accounting_period_id'];
    protected array $relations  = ['branch', 'currency', 'accountingPeriod', 'lines.account', 'postedBy'];
    
    protected function model(): string { 
        return JournalEntry::class; 
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($data) {
            $lines = $data['lines'] ?? [];
            unset($data['lines']);
            
            if (empty($data['entry_number'])) {
                $data['entry_number'] = (new JournalEntry())->generateNumber('entry_number');
            }
            
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            
            if (!isset($data['status']) || empty($data['status'])) {
                $data['status'] = 'draft';
            }
            
            $totalDebit = array_sum(array_column($lines, 'debit'));
            $totalCredit = array_sum(array_column($lines, 'credit'));
            
            if (abs($totalDebit - $totalCredit) > 0.01) {
                throw ValidationException::withMessages(['lines' => 'Total Debit must equal Total Credit.']);
            }
            
            $data['total_debit'] = $totalDebit;
            $data['total_credit'] = $totalCredit;
            
            $entry = parent::create($data);
            
            if (!empty($lines)) {
                foreach ($lines as $index => $line) {
                    $line['tenant_id'] = Auth::user()->tenant_id;
                    $line['sort_order'] = $index;
                    $line['base_debit'] = $line['debit'] * ($data['exchange_rate'] ?? 1);
                    $line['base_credit'] = $line['credit'] * ($data['exchange_rate'] ?? 1);
                    $line['created_by'] = Auth::id();
                    $entry->lines()->create($line);
                }
            }
            
            return $entry->load('lines.account', 'currency', 'branch');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($model, $data) {
            $lines = $data['lines'] ?? [];
            unset($data['lines']);
            
            $data['updated_by'] = Auth::id();
            
            if (!isset($data['status']) || empty($data['status'])) {
                $data['status'] = 'draft';
            }
            
            $totalDebit = array_sum(array_column($lines, 'debit'));
            $totalCredit = array_sum(array_column($lines, 'credit'));
            
            if (abs($totalDebit - $totalCredit) > 0.01) {
                throw ValidationException::withMessages(['lines' => 'Total Debit must equal Total Credit.']);
            }
            
            $data['total_debit'] = $totalDebit;
            $data['total_credit'] = $totalCredit;
            
            $model->update($data);
            $model->lines()->delete();
            
            if (!empty($lines)) {
                foreach ($lines as $index => $line) {
                    $line['tenant_id'] = Auth::user()->tenant_id;
                    $line['sort_order'] = $index;
                    $line['base_debit'] = $line['debit'] * ($data['exchange_rate'] ?? 1);
                    $line['base_credit'] = $line['credit'] * ($data['exchange_rate'] ?? 1);
                    $line['updated_by'] = Auth::id();
                    $model->lines()->create($line);
                }
            }
            
            return $model->load('lines.account', 'currency', 'branch');
        });
    }

    public function post(JournalEntry $entry): JournalEntry 
    {
        if ($entry->status !== 'draft') {
            throw ValidationException::withMessages(['status' => 'Only draft entries can be posted.']);
        }
        
        return DB::transaction(function () use ($entry) {
            $entry->update([
                'status' => 'posted', 
                'posted_by' => Auth::id(), 
                'posted_at' => now()
            ]);
            foreach ($entry->lines as $line) {
                $account = \App\Models\Finance\ChartOfAccount::find($line->account_id);
                if (!$account) continue;

                $netChange = $line->base_debit - $line->base_credit;
            
                if (in_array($account->account_type, ['asset', 'expense'])) {
                    $account->increment('current_balance', $netChange);
                } else {
                    $account->increment('current_balance', -$netChange);
                }
            }
            
            return $entry->refresh();
        });
    }


    public function reverse(JournalEntry $entry): JournalEntry 
    {
        if ($entry->status !== 'posted') {
            throw ValidationException::withMessages(['status' => 'Only posted entries can be reversed.']);
        }

        DB::transaction(function () use ($entry) {
            $reversalNumber = $entry->entry_number . '-REV-' . now()->format('YmdHis');

            $reversalEntry = JournalEntry::create([
                'tenant_id' => $entry->tenant_id,
                'branch_id' => $entry->branch_id,
                'accounting_period_id' => $entry->accounting_period_id,
                'entry_number' => $reversalNumber,
                'entry_date' => now()->toDateString(),
                'currency_id' => $entry->currency_id,
                'exchange_rate' => $entry->exchange_rate,
                'description' => "Reversal of: {$entry->entry_number}",
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
                'total_debit' => $entry->total_credit,  
                'total_credit' => $entry->total_debit,   
            ]);

            foreach ($entry->lines as $line) {
                $reversalEntry->lines()->create([
                    'tenant_id' => $entry->tenant_id,
                    'account_id' => $line->account_id,
                    'description' => "Reversal: " . ($line->description ?: 'Entry Line'),
                    'debit' => $line->credit,
                    'credit' => $line->debit,
                    'base_debit' => $line->base_credit ?? 0,
                    'base_credit' => $line->base_debit ?? 0,
                    'sort_order' => $line->sort_order,
                    'created_by' => Auth::id(),
                ]);
            }

  
            $entry->update(['status' => 'reversed']);
        });

        return $entry->refresh();
    }

    public function getDropdownData(): array 
    {
        return [
            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])
                ->values(),
            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])
                ->values(),
            'periods' => \App\Models\Finance\AccountingPeriod::where('status', 'open')
                ->select('id', 'period_name')
                ->get()
                ->map(fn($p) => ['value' => (string)$p->id, 'label' => $p->period_name])
                ->values(),
            'accounts' => \App\Models\Finance\ChartOfAccount::where('is_active', true)
                ->where('is_group', false)
                ->select('id', 'account_code', 'account_name')
                ->get()
                ->map(fn($a) => ['value' => (string)$a->id, 'label' => "{$a->account_code} - {$a->account_name}"])
                ->values(),
        ];
    }
}