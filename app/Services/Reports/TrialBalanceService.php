<?php

namespace App\Services\Reports;

use App\Models\Finance\ChartOfAccount;
use App\Models\Finance\JournalEntryLine;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class TrialBalanceService
{
    
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();
        $showZero = $filters['show_zero_balances'] ?? false;


        $accounts = ChartOfAccount::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->where('is_group', false)
            ->select('id', 'account_code', 'account_name', 'opening_balance', 'opening_balance_type')
            ->orderBy('account_code')
            ->get();

        $reportData = [];
        
        $totalOpeningDebit = 0;
        $totalOpeningCredit = 0;
        $totalPeriodDebit = 0;
        $totalPeriodCredit = 0;
        $totalClosingDebit = 0;
        $totalClosingCredit = 0;

        foreach ($accounts as $account) {
   
            $openingDebit = $account->opening_balance_type === 'debit' ? (float) $account->opening_balance : 0;
            $openingCredit = $account->opening_balance_type === 'credit' ? (float) $account->opening_balance : 0;

            $prePeriod = JournalEntryLine::whereHas('journalEntry', function ($q) use ($tenantId, $dateFrom) {
                $q->where('tenant_id', $tenantId)
                  ->where('status', 'posted')
                  ->where('entry_date', '<', $dateFrom);
            })->where('account_id', $account->id)
              ->selectRaw('SUM(base_debit) as debit, SUM(base_credit) as credit')
              ->first();

            $openingDebit += (float) ($prePeriod->debit ?? 0);
            $openingCredit += (float) ($prePeriod->credit ?? 0);

            $netOpening = $openingDebit - $openingCredit;
            $displayOpeningDebit = $netOpening > 0 ? $netOpening : 0;
            $displayOpeningCredit = $netOpening < 0 ? abs($netOpening) : 0;

     
            $period = JournalEntryLine::whereHas('journalEntry', function ($q) use ($tenantId, $dateFrom, $dateTo) {
                $q->where('tenant_id', $tenantId)
                  ->where('status', 'posted')
                  ->whereBetween('entry_date', [$dateFrom, $dateTo]);
            })->where('account_id', $account->id)
              ->selectRaw('SUM(base_debit) as debit, SUM(base_credit) as credit')
              ->first();

            $periodDebit = (float) ($period->debit ?? 0);
            $periodCredit = (float) ($period->credit ?? 0);

   
            $netClosing = $netOpening + $periodDebit - $periodCredit;
            $displayClosingDebit = $netClosing > 0 ? $netClosing : 0;
            $displayClosingCredit = $netClosing < 0 ? abs($netClosing) : 0;

  
            if (!$showZero && 
                $displayOpeningDebit == 0 && $displayOpeningCredit == 0 && 
                $periodDebit == 0 && $periodCredit == 0 && 
                $displayClosingDebit == 0 && $displayClosingCredit == 0) {
                continue;
            }

            $reportData[] = [
                'account_code' => $account->account_code,
                'account_name' => $account->account_name,
                'opening_debit' => round($displayOpeningDebit, 2),
                'opening_credit' => round($displayOpeningCredit, 2),
                'period_debit' => round($periodDebit, 2),
                'period_credit' => round($periodCredit, 2),
                'closing_debit' => round($displayClosingDebit, 2),
                'closing_credit' => round($displayClosingCredit, 2),
            ];

            $totalOpeningDebit += $displayOpeningDebit;
            $totalOpeningCredit += $displayOpeningCredit;
            $totalPeriodDebit += $periodDebit;
            $totalPeriodCredit += $periodCredit;
            $totalClosingDebit += $displayClosingDebit;
            $totalClosingCredit += $displayClosingCredit;
        }

        return [
            'summary' => [
                'total_opening_debit' => round($totalOpeningDebit, 2),
                'total_opening_credit' => round($totalOpeningCredit, 2),
                'total_period_debit' => round($totalPeriodDebit, 2),
                'total_period_credit' => round($totalPeriodCredit, 2),
                'total_closing_debit' => round($totalClosingDebit, 2),
                'total_closing_credit' => round($totalClosingCredit, 2),
            ],
            'accounts' => $reportData,
        ];
    }
}