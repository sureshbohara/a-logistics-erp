<?php

namespace App\Services\Reports;

use App\Models\Finance\{Invoice, Bill};
use App\Models\Jobs\JobCost;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class RevenueCostService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfYear()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

      
        $totalRevenue = Invoice::where('tenant_id', $tenantId)
            ->whereBetween('invoice_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['sent', 'partial', 'paid', 'overdue'])
            ->sum('base_total_amount');

   
        $totalBills = Bill::where('tenant_id', $tenantId)
            ->whereBetween('bill_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['received', 'partial', 'paid', 'overdue'])
            ->sum('base_total_amount');

        $totalJobCosts = JobCost::where('tenant_id', $tenantId)
            ->whereBetween('transaction_date', [$dateFrom, $dateTo])
            ->where('status', 'posted')
            ->sum('base_amount');

        $totalCost = $totalBills + $totalJobCosts;
        $profit = $totalRevenue - $totalCost;
        $margin = $totalRevenue > 0 ? ($profit / $totalRevenue) * 100 : 0;

 
        $monthlyData = $this->getMonthlyTrend($tenantId, $dateFrom, $dateTo);

        return [
            'summary' => [
                'total_revenue' => round($totalRevenue, 2),
                'total_cost' => round($totalCost, 2),
                'net_profit' => round($profit, 2),
                'profit_margin' => round($margin, 2),
            ],
            'monthly_trend' => $monthlyData,
        ];
    }

    protected function getMonthlyTrend(string $tenantId, string $dateFrom, string $dateTo): array
    {
        $start = Carbon::parse($dateFrom)->startOfMonth();
        $end = Carbon::parse($dateTo)->endOfMonth();
        $months = [];
        $current = $start->copy();

        while ($current <= $end) {
            $mStart = $current->copy()->startOfMonth()->toDateString();
            $mEnd = $current->copy()->endOfMonth()->toDateString();

            $rev = Invoice::where('tenant_id', $tenantId)->whereBetween('invoice_date', [$mStart, $mEnd])->sum('base_total_amount');
            $cost = Bill::where('tenant_id', $tenantId)->whereBetween('bill_date', [$mStart, $mEnd])->sum('base_total_amount') 
                   + JobCost::where('tenant_id', $tenantId)->whereBetween('transaction_date', [$mStart, $mEnd])->sum('base_amount');

            $months[] = [
                'month' => $current->format('M Y'),
                'revenue' => round($rev, 2),
                'cost' => round($cost, 2),
                'profit' => round($rev - $cost, 2),
            ];
            $current->addMonth();
        }
        return $months;
    }
}