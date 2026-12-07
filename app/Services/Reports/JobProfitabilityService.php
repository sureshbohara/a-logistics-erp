<?php

namespace App\Services\Reports;

use App\Models\Jobs\Job;
use App\Models\Jobs\JobCost;
use App\Models\Jobs\JobRevenue;
use App\Models\Finance\Invoice;
use App\Models\Transport\Trip;
use App\Models\Transport\CarryingOperation;
use App\Models\Shipment\FreightCost;
use App\Models\Transport\CarryingExpense;
use App\Models\Transport\TransportationExpense;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class JobProfitabilityService
{
    public function getProfitability(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;

        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();
        $customerId = $filters['customer_id'] ?? null;
        $status = $filters['status'] ?? null;

   
        $jobsQuery = Job::where('tenant_id', $tenantId)
            ->with(['customer:id,company_name'])
            ->when($customerId, fn($q) => $q->where('customer_id', $customerId))
            ->when($status, fn($q) => $q->where('status', $status))
            ->orderBy('job_number', 'asc');

        $jobs = $jobsQuery->get();

     
        $jobData = $jobs->map(function ($job) use ($dateFrom, $dateTo) {
            $revenue = $this->calculateRevenue($job, $dateFrom, $dateTo);
            $cost = $this->calculateCost($job, $dateFrom, $dateTo);
            $profit = $revenue - $cost;
            $margin = $revenue > 0 ? ($profit / $revenue) * 100 : 0;

            return [
                'id' => $job->id,
                'job_number' => $job->job_number,
                'job_title' => $job->job_title ?? 'N/A',
                'customer' => $job->customer?->company_name ?? 'Unknown',
                'status' => $job->status,
                'start_date' => $job->job_date, 
                'revenue' => round($revenue, 2),
                'cost' => round($cost, 2),
                'profit' => round($profit, 2),
                'margin' => round($margin, 2),
            ];
        });


        $totalRevenue = $jobData->sum('revenue');
        $totalCost = $jobData->sum('cost');
        $totalProfit = $totalRevenue - $totalCost;
        $avgMargin = $totalRevenue > 0 ? ($totalProfit / $totalRevenue) * 100 : 0;

      
        $monthlyTrend = $this->getMonthlyTrend($tenantId, $dateFrom, $dateTo);

        return [
            'summary' => [
                'total_revenue' => round($totalRevenue, 2),
                'total_cost' => round($totalCost, 2),
                'total_profit' => round($totalProfit, 2),
                'avg_margin' => round($avgMargin, 2),
                'total_jobs' => $jobData->count(),
                'profitable_jobs' => $jobData->where('profit', '>', 0)->count(),
                'loss_jobs' => $jobData->where('profit', '<', 0)->count(),
            ],
            'jobs' => $jobData->values(),
            'monthly_trend' => $monthlyTrend,
        ];
    }

 
    protected function calculateRevenue(Job $job, string $dateFrom, string $dateTo): float
    {
        $revenue = 0.0;


        $jobRevenue = JobRevenue::where('job_id', $job->id)
            ->whereBetween('transaction_date', [$dateFrom, $dateTo])
            ->where('status', 'posted')
            ->sum('base_amount');
        $revenue += (float) $jobRevenue;

        
        $invoiceRevenue = Invoice::where('job_id', $job->id)
            ->whereBetween('invoice_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['sent', 'partial', 'paid', 'overdue'])
            ->sum('base_total_amount');
        $revenue += (float) $invoiceRevenue;

        return $revenue;
    }

 
    protected function calculateCost(Job $job, string $dateFrom, string $dateTo): float
    {
        $cost = 0.0;


        $jobCost = JobCost::where('job_id', $job->id)
            ->whereBetween('transaction_date', [$dateFrom, $dateTo])
            ->where('status', 'posted')
            ->sum('base_amount');
        $cost += (float) $jobCost;

    
        $fuelCost = DB::table('fuel_records')
            ->join('trips', 'trips.id', '=', 'fuel_records.trip_id')
            ->where('trips.job_id', $job->id)
            ->whereBetween('fuel_records.fuel_date', [$dateFrom, $dateTo])
            ->sum('fuel_records.total_amount');
        $cost += (float) $fuelCost;


        $tripExpenses = TransportationExpense::whereHas('trip', fn($q) => $q->where('job_id', $job->id))
            ->whereIn('status', ['approved', 'posted'])
            ->whereBetween('expense_date', [$dateFrom, $dateTo])
            ->sum('base_amount');
        $cost += (float) $tripExpenses;

  
        $carryingExpenses = CarryingExpense::whereHas('carryingOperation', fn($q) => $q->where('job_id', $job->id))
            ->whereBetween('expense_date', [$dateFrom, $dateTo])
            ->sum('base_amount');
        $cost += (float) $carryingExpenses;

 
        $freightCost = FreightCost::whereHas('shipment', fn($q) => $q->where('job_id', $job->id))
            ->whereIn('status', ['approved', 'invoiced', 'paid'])
            ->whereBetween('cost_date', [$dateFrom, $dateTo])
            ->sum('base_amount');
        $cost += (float) $freightCost;

        return $cost;
    }

 
    protected function getMonthlyTrend(string $tenantId, string $dateFrom, string $dateTo): array
    {
        $start = Carbon::parse($dateFrom)->startOfMonth();
        $end = Carbon::parse($dateTo)->endOfMonth();

        $months = [];
        $current = $start->copy();

        while ($current <= $end) {
            $monthStart = $current->copy()->startOfMonth()->toDateString();
            $monthEnd = $current->copy()->endOfMonth()->toDateString();

            // Monthly cost trend across all jobs
            $monthlyCost = JobCost::where('tenant_id', $tenantId)
                ->whereBetween('transaction_date', [$monthStart, $monthEnd])
                ->sum('base_amount');

            $months[] = [
                'month' => $current->format('M Y'),
                'revenue' => round($monthlyCost, 2), 
            ];

            $current->addMonth();
        }

        return $months;
    }

 
    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'customers' => \App\Models\CRM\Customer::where('tenant_id', $tenantId)
                ->where('status', 'active')
                ->select('id', 'company_name')
                ->orderBy('company_name')
                ->get()
                ->map(fn($c) => ['value' => (string) $c->id, 'label' => $c->company_name])
                ->values(),
            
            'statuses' => collect([
                ['value' => 'draft', 'label' => 'Draft'],
                ['value' => 'open', 'label' => 'Open'],
                ['value' => 'in_progress', 'label' => 'In Progress'],
                ['value' => 'completed', 'label' => 'Completed'],
                ['value' => 'cancelled', 'label' => 'Cancelled'],
            ]),
        ];
    }
}