<?php

namespace App\Http\Controllers;

use App\Models\CRM\Customer;
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Models\Finance\{Invoice, Bill, BankAccount};
use App\Models\Procurement\PurchaseOrder;
use App\Models\Inventory\InventoryItem;
use App\Models\Approval\{ApprovalRequest, Approval};
use App\Models\AuditLog; 
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $tenantId = $user->tenant_id;

       
        $monthlyRevenue = (float) Invoice::where('tenant_id', $tenantId)
            ->whereMonth('invoice_date', Carbon::now()->month)
            ->sum('total_amount');

        $monthlyExpenses = (float) Bill::where('tenant_id', $tenantId)
            ->whereMonth('bill_date', Carbon::now()->month)
            ->sum('total_amount');

        $monthlyNetProfit = $monthlyRevenue - $monthlyExpenses;

   
        $stats = [
            'total_jobs' => Job::where('tenant_id', $tenantId)->count(),
            'monthly_revenue' => $monthlyRevenue,
            'monthly_expenses' => $monthlyExpenses,
            'monthly_net_profit' => $monthlyNetProfit,
            'pending_invoices_count' => Invoice::where('tenant_id', $tenantId)->where('status', '!=', 'paid')->count(),
            'pending_invoices_amount' => (float) Invoice::where('tenant_id', $tenantId)->where('status', '!=', 'paid')->sum('balance_amount'),
            'active_customers' => Customer::where('tenant_id', $tenantId)->where('status', 'active')->count(),
            'pending_approvals' => ApprovalRequest::where('tenant_id', $tenantId)
                ->whereIn('status', ['pending', 'in_progress'])->count(),
            'approved_today' => Approval::where('tenant_id', $tenantId)
                ->where('approver_id', $user->id)
                ->whereDate('decided_at', today())
                ->where('decision', 'approved')->count(),
        ];


        $financials = [
            'receivables' => (float) Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])->sum('balance_amount'),
            'payables' => (float) Bill::where('tenant_id', $tenantId)
                ->whereIn('status', ['received', 'partial', 'overdue'])->sum('balance_amount'),
            'cash_position' => (float) BankAccount::where('tenant_id', $tenantId)
                ->where('is_active', true)->sum('current_balance'),
        ];


        $alerts = [
            'low_stock_items' => InventoryItem::where('tenant_id', $tenantId)
                ->whereColumn('current_stock', '<=', 'minimum_stock')->count(),
            'pending_pos' => PurchaseOrder::where('tenant_id', $tenantId)
                ->where('status', 'pending_approval')->count(),
            'in_transit_shipments' => Shipment::where('tenant_id', $tenantId)
                ->where('status', 'in_transit')->count(),
        ];


        $jobStats = [
            'draft' => Job::where('tenant_id', $tenantId)->where('status', 'draft')->count(),
            'open' => Job::where('tenant_id', $tenantId)->where('status', 'open')->count(),
            'in_progress' => Job::where('tenant_id', $tenantId)->where('status', 'in_progress')->count(),
            'completed' => Job::where('tenant_id', $tenantId)->where('status', 'completed')->count(),
        ];


        $recentActivities = AuditLog::where('tenant_id', $tenantId)
            ->select('id', 'event', 'subject_type', 'description', 'user_id', 'created_at')
            ->with('user:id,username,email')
            ->latest('created_at')
            ->limit(8)
            ->get()
            ->map(function ($log) {
                $icon = 'check';
                $color = 'green';
                if ($log->event === 'deleted') { 
                    $icon = 'alert'; 
                    $color = 'red'; 
                } elseif ($log->event === 'updated') { 
                    $icon = 'dollar'; 
                    $color = 'blue'; 
                }

                return [
                    'id' => $log->id,
                    'user' => $log->user ? ($log->user->username ?? $log->user->email) : 'System',
                    'action' => ucfirst($log->event),
                    'subject' => class_basename($log->subject_type),
                    'description' => $log->description ?: ('Modified fields in ' . class_basename($log->subject_type)),
                    'time' => $log->created_at->diffForHumans(),
                    'icon' => $icon,
                    'color' => $color,
                ];
            });

       
        $sixMonthsAgo = Carbon::now()->subMonths(5)->startOfMonth();
        $rawInvoices = Invoice::where('tenant_id', $tenantId)
            ->where('invoice_date', '>=', $sixMonthsAgo)
            ->select('invoice_date', 'total_amount')
            ->get();

        $groupedRevenue = $rawInvoices->groupBy(fn($item) => Carbon::parse($item->invoice_date)->format('M'))
            ->map(fn($monthInvoices) => (float) $monthInvoices->sum('total_amount'));

        $chartData = collect();
        for ($i = 5; $i >= 0; $i--) {
            $monthName = Carbon::now()->subMonths($i)->format('M');
            $chartData->push([
                'month' => $monthName,
                'revenue' => $groupedRevenue->get($monthName, 0.0),
            ]);
        }

 
        $topActiveJobs = Job::where('tenant_id', $tenantId)
            ->whereIn('status', ['open', 'in_progress'])
            ->with(['customer:id,company_name'])
            ->orderBy('updated_at', 'desc')
            ->limit(5)
            ->get(['id', 'job_number', 'status', 'customer_id'])
            ->map(fn($job) => [
                'id' => $job->id,
                'job_number' => $job->job_number,
                'customer' => $job->customer?->company_name ?? 'Unknown Client',
                'status' => str_replace('_', ' ', ucfirst($job->status)),
            ]);

 
        return Inertia::render('Dashboard/Index', [
            'stats' => $stats,
            'financials' => $financials,
            'alerts' => $alerts,
            'jobStats' => $jobStats,
            'recentActivities' => $recentActivities,
            'chartData' => $chartData,
            'topActiveJobs' => $topActiveJobs, 
        ]);
    }
}