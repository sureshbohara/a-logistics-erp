<?php

namespace App\Services\Reports;

use App\Models\Finance\ChartOfAccount;
use App\Models\Finance\JournalEntry;
use App\Models\Finance\JournalEntryLine;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class GeneralLedgerService
{
   
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();
        $accountId = $filters['account_id'] ?? null;

 
       $query = JournalEntryLine::query()
            ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
            ->where('journal_entries.tenant_id', $tenantId)
            ->where('journal_entries.status', 'posted')
            ->whereBetween('journal_entries.entry_date', [$dateFrom, $dateTo])
            ->whereNull('journal_entries.deleted_at')
            ->where('journal_entry_lines.tenant_id', $tenantId)
            ->with([
                'account:id,account_code,account_name',
                'journalEntry:id,entry_number,entry_date,description'
            ])
            ->select('journal_entry_lines.*')
            ->orderBy('journal_entries.entry_date', 'asc')
            ->orderBy('journal_entries.id', 'asc');       

   
        if ($accountId) {
            $query->where('account_id', $accountId);
        }

        $lines = $query->get();

  
        $openingDebit = 0;
        $openingCredit = 0;

        $openingQuery = JournalEntryLine::whereHas('journalEntry', function ($q) use ($tenantId, $dateFrom) {
            $q->where('tenant_id', $tenantId)
              ->where('status', 'posted')
              ->where('entry_date', '<', $dateFrom);
        });

        if ($accountId) {
            $openingQuery->where('account_id', $accountId);
        }

        $openingBalances = $openingQuery->selectRaw('SUM(base_debit) as total_debit, SUM(base_credit) as total_credit')->first();
        
        if ($openingBalances) {
            $openingDebit = (float) ($openingBalances->total_debit ?? 0);
            $openingCredit = (float) ($openingBalances->total_credit ?? 0);
        }

        $openingBalance = $openingDebit - $openingCredit;
        $runningBalance = $openingBalance;

        $totalDebit = 0;
        $totalCredit = 0;

        $transactions = $lines->map(function ($line) use (&$runningBalance, &$totalDebit, &$totalCredit) {
            $debit = (float) $line->base_debit;
            $credit = (float) $line->base_credit;
            
            $totalDebit += $debit;
            $totalCredit += $credit;
            
            $runningBalance += ($debit - $credit);

            return [
                'date' => $line->journalEntry->entry_date,
                'entry_number' => $line->journalEntry->entry_number,
                'description' => $line->description ?: $line->journalEntry->description,
                'account_code' => $line->account->account_code,
                'account_name' => $line->account->account_name,
                'debit' => $debit,
                'credit' => $credit,
                'balance' => $runningBalance,
            ];
        });

        $closingBalance = $openingBalance + $totalDebit - $totalCredit;

        return [
            'summary' => [
                'opening_balance' => round($openingBalance, 2),
                'total_debit' => round($totalDebit, 2),
                'total_credit' => round($totalCredit, 2),
                'closing_balance' => round($closingBalance, 2),
            ],
            'transactions' => $transactions,
        ];
    }

  
    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        $accounts = ChartOfAccount::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->where('is_group', false)
            ->select('id', 'account_code', 'account_name')
            ->orderBy('account_code')
            ->get()
            ->map(function ($account) {
                return [
                    'value' => (string) $account->id,
                    'label' => $account->account_code . ' - ' . $account->account_name,
                ];
            })
            ->values();

        return [
            'accounts' => $accounts,
        ];
    }
}