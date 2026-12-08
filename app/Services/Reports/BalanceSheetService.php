<?php

namespace App\Services\Reports;

use App\Models\Finance\ChartOfAccount;
use App\Models\Finance\JournalEntryLine;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class BalanceSheetService
{
   
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $asOfDate = $filters['as_of_date'] ?? Carbon::now()->toDateString();

    
        $accounts = ChartOfAccount::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->where('is_group', false)
            ->select('id', 'account_code', 'account_name', 'account_type', 'account_group', 
                     'opening_balance', 'opening_balance_type')
            ->orderBy('account_code')
            ->get();

        $assets = [];
        $liabilities = [];
        $equity = [];

        $totalAssets = 0;
        $totalLiabilities = 0;
        $totalEquity = 0;

        foreach ($accounts as $account) {
   
            $openingDebit = $account->opening_balance_type === 'debit' 
                ? (float) $account->opening_balance : 0;
            $openingCredit = $account->opening_balance_type === 'credit' 
                ? (float) $account->opening_balance : 0;

        
            $period = JournalEntryLine::whereHas('journalEntry', function ($q) use ($tenantId, $asOfDate) {
                $q->where('tenant_id', $tenantId)
                  ->where('status', 'posted')
                  ->where('entry_date', '<=', $asOfDate);
            })->where('account_id', $account->id)
              ->selectRaw('SUM(base_debit) as debit, SUM(base_credit) as credit')
              ->first();

            $totalDebit = $openingDebit + (float) ($period->debit ?? 0);
            $totalCredit = $openingCredit + (float) ($period->credit ?? 0);

        
            $balance = 0;
            if (in_array($account->account_type, ['asset', 'expense'])) {
                $balance = $totalDebit - $totalCredit;
            } else {
                $balance = $totalCredit - $totalDebit;
            }

            if (abs($balance) < 0.01) continue; 

            $accountData = [
                'account_code' => $account->account_code,
                'account_name' => $account->account_name,
                'account_group' => $account->account_group,
                'balance' => round($balance, 2),
            ];

        
            if ($account->account_type === 'asset') {
                $assets[] = $accountData;
                $totalAssets += $balance;
            } elseif ($account->account_type === 'liability') {
                $liabilities[] = $accountData;
                $totalLiabilities += $balance;
            } elseif ($account->account_type === 'equity') {
                $equity[] = $accountData;
                $totalEquity += $balance;
            }
    
        }

        $totalLiabilitiesAndEquity = $totalLiabilities + $totalEquity;
        $difference = $totalAssets - $totalLiabilitiesAndEquity;

        return [
            'summary' => [
                'total_assets' => round($totalAssets, 2),
                'total_liabilities' => round($totalLiabilities, 2),
                'total_equity' => round($totalEquity, 2),
                'total_liabilities_and_equity' => round($totalLiabilitiesAndEquity, 2),
                'difference' => round($difference, 2),
                'is_balanced' => abs($difference) < 0.01,
            ],
            'assets' => $assets,
            'liabilities' => $liabilities,
            'equity' => $equity,
            'as_of_date' => $asOfDate,
        ];
    }
}