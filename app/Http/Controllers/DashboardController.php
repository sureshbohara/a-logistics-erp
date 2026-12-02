<?php

namespace App\Http\Controllers;

use App\Models\CRM\{Customer, Lead};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Models\Finance\Invoice;
use App\Models\Procurement\PurchaseOrder;
use App\Models\Inventory\InventoryItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $tenantId = auth()->user()->tenant_id;

       
        $monthlyRevenue = Invoice::where('tenant_id', $tenantId)
            ->whereMonth('invoice_date', Carbon::now()->month)
            ->sum('total_amount');

        $pendingInvoicesAmount = Invoice::where('tenant_id', $tenantId)
            ->where('status', '!=', 'paid')
            ->sum('balance_amount');

        $stats = [
            'total_jobs' => Job::where('tenant_id', $tenantId)->count(),
            'monthly_revenue' => (float) $monthlyRevenue,
            'pending_invoices_count' => Invoice::where('tenant_id', $tenantId)->where('status', '!=', 'paid')->count(),
            'pending_invoices_amount' => (float) $pendingInvoicesAmount,
            'active_customers' => Customer::where('tenant_id', $tenantId)->where('status', 'active')->count(),
        ];

       
        $alerts = [
            'low_stock_items' => InventoryItem::where('tenant_id', $tenantId)
                ->whereColumn('current_stock', '<=', 'minimum_stock')->count(),
            'pending_pos' => PurchaseOrder::where('tenant_id', $tenantId)
                ->where('status', 'pending_approval')->count(),
            'in_transit_shipments' => Shipment::where('tenant_id', $tenantId)
                ->where('status', 'in_transit')->count(),
        ];

 
        $jobs = Job::with('customer')->where('tenant_id', $tenantId)
            ->latest('created_at')->limit(3)->get()->map(fn($j) => [
                'id' => 'job_' . $j->id,
                'title' => 'New Job Created',
                'subtitle' => "Job #{$j->job_number} for {$j->customer?->company_name}",
                'time' => $j->created_at->diffForHumans(),
                'timestamp' => $j->created_at->timestamp,
                'icon' => 'check',
                'color' => 'green'
            ]);

        $invoices = Invoice::with('customer')->where('tenant_id', $tenantId)
            ->latest('created_at')->limit(3)->get()->map(fn($i) => [
                'id' => 'inv_' . $i->id,
                'title' => $i->status === 'paid' ? 'Invoice Paid' : 'New Invoice Generated',
                'subtitle' => "NPR " . number_format($i->total_amount, 2) . " from {$i->customer?->company_name}",
                'time' => $i->created_at->diffForHumans(),
                'timestamp' => $i->created_at->timestamp,
                'icon' => 'dollar',
                'color' => 'blue'
            ]);

        $recentActivities = $jobs->concat($invoices)
            ->sortByDesc('timestamp')
            ->take(5)
            ->values()
            ->map(fn($item) => collect($item)->except('timestamp')->toArray());

  
        $sixMonthsAgo = Carbon::now()->subMonths(5)->startOfMonth();
        
        $rawInvoices = Invoice::where('tenant_id', $tenantId)
            ->where('invoice_date', '>=', $sixMonthsAgo)
            ->select('invoice_date', 'total_amount')
            ->get();


        $groupedRevenue = $rawInvoices->groupBy(function ($item) {
            return Carbon::parse($item->invoice_date)->format('M');
        })->map(function ($monthInvoices) {
            return (float) $monthInvoices->sum('total_amount');
        });

   
        $chartData = collect();
        for ($i = 5; $i >= 0; $i--) {
            $monthName = Carbon::now()->subMonths($i)->format('M');
            $chartData->push([
                'month' => $monthName,
                'revenue' => $groupedRevenue->get($monthName, 0.0),
            ]);
        }

        return Inertia::render('Dashboard/Index', [
            'stats' => $stats,
            'alerts' => $alerts,
            'recentActivities' => $recentActivities,
            'chartData' => $chartData,
        ]);
    }
}