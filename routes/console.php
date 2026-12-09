<?php

use Illuminate\Support\Facades\Schedule;
use App\Models\Jobs\Job;
use App\Models\Finance\Invoice;
use App\Models\Transport\Vehicle;
use App\Models\Auth\User;
use App\Services\NotificationService;


Schedule::call(function () {
    $notificationService = app(NotificationService::class);
    
    $urgentJobs = Job::where('status', 'in_progress')
        ->whereNotNull('deadline')
        ->where('deadline', '<=', now()->addHours(24))
        ->where('deadline', '>=', now())
        ->with('assignedEmployee.user')
        ->get();

    foreach ($urgentJobs as $job) {
        if ($job->assignedEmployee?->user) {
            $user = $job->assignedEmployee->user;
            $hoursLeft = now()->diffInHours($job->deadline);
            
            $notificationService->createAlert(
                user: $user,
                type: 'job_deadline',
                title: 'Job Deadline Approaching',
                message: "Job {$job->job_number} deadline is in {$hoursLeft} hours.",
                actionUrl: route('jobs.show', $job->id),
                severity: $hoursLeft <= 6 ? 'danger' : 'warning',
                sourceType: get_class($job),
                sourceId: (string) $job->id
            );
        }
    }
})->hourly()->name('job-deadline-checker');

// ─── Invoice Overdue Checker ────
Schedule::call(function () {
    $notificationService = app(NotificationService::class);
    
    $overdueInvoices = Invoice::whereIn('status', ['sent', 'partial'])
        ->whereNotNull('due_date')
        ->where('due_date', '<', now())
        ->where('balance_amount', '>', 0)
        ->with('customer')
        ->get();

    // Finance Manager 
    $financeUsers = User::whereHas('roles', function($q) {
        $q->where('role_code', 'finance_manager');
    })->get();

    foreach ($financeUsers as $user) {
        $notificationService->createAlert(
            user: $user,
            type: 'overdue_invoices',
            title: 'Overdue Invoices Alert',
            message: "{$overdueInvoices->count()} invoices are overdue. Total amount: NPR " . number_format($overdueInvoices->sum('balance_amount'), 2),
            actionUrl: route('finance.invoices.index', ['status' => 'overdue']),
            severity: 'warning'
        );
    }
})->dailyAt('08:00')->name('invoice-overdue-checker');

// ─── Vehicle Document Expiry Checker─────
Schedule::call(function () {
    $notificationService = app(NotificationService::class);
    
    $expiringVehicles = Vehicle::where('status', 'active')
        ->where(function ($q) {
            $q->where('insurance_expiry', '<=', now()->addDays(30))
              ->orWhere('registration_expiry', '<=', now()->addDays(30))
              ->orWhere('fitness_certificate_expiry', '<=', now()->addDays(30));
        })
        ->get();

    // Transport Manager alert
    $transportUsers = User::whereHas('roles', function($q) {
        $q->where('role_code', 'transport_manager');
    })->get();

    foreach ($transportUsers as $user) {
        $notificationService->createAlert(
            user: $user,
            type: 'vehicle_expiry',
            title: 'Vehicle Documents Expiring Soon',
            message: "{$expiringVehicles->count()} vehicles have documents expiring within 30 days.",
            actionUrl: route('transport.vehicles.index'),
            severity: 'warning'
        );
    }
})->weekly()->name('vehicle-expiry-checker');

// ─── Daily Summary Email  ──────────────────
Schedule::call(function () {
    $tenantId = \App\Models\Auth\Tenant::first()?->id;
    
    $todayStats = [
        'new_jobs' => Job::where('tenant_id', $tenantId)->whereDate('created_at', today())->count(),
        'completed_jobs' => Job::where('tenant_id', $tenantId)->where('status', 'completed')->whereDate('updated_at', today())->count(),
        'invoices_created' => Invoice::where('tenant_id', $tenantId)->whereDate('created_at', today())->count(),
        'total_revenue' => Invoice::where('tenant_id', $tenantId)->whereDate('invoice_date', today())->sum('total_amount'),
    ];

    // Admin  summary 
    $admins = User::where('tenant_id', $tenantId)
        ->whereHas('roles', function($q) {
            $q->whereIn('role_code', ['super_admin', 'admin']);
        })
        ->get();

    $notificationService = app(NotificationService::class);
    
    foreach ($admins as $admin) {
        $message = "Today's Summary:\n" .
                   "• New Jobs: {$todayStats['new_jobs']}\n" .
                   "• Completed Jobs: {$todayStats['completed_jobs']}\n" .
                   "• Invoices Created: {$todayStats['invoices_created']}\n" .
                   "• Revenue: NPR " . number_format($todayStats['total_revenue'], 2);

        $notificationService->createAlert(
            user: $admin,
            type: 'daily_summary',
            title: 'Daily Business Summary',
            message: $message,
            actionUrl: route('dashboard'),
            severity: 'info'
        );
    }
})->dailyAt('18:00')->name('daily-summary');