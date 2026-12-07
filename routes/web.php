<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Audit\AuditLogController;
Route::middleware('web')->group(function () {

    require __DIR__ . '/web/auth.php';

    Route::middleware(['auth', 'tenant', 'verified'])->group(function () {

        Route::get('/dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])
            ->name('dashboard');


        Route::get('/global-search', [App\Http\Controllers\GlobalSearchController::class, 'search'])->name('global.search');


        
        Route::prefix('audit')->name('audit.')->middleware(['auth'])->group(function () {
            Route::get('logs', [AuditLogController::class, 'index'])->name('logs.index');
            Route::get('logs/{log}', [AuditLogController::class, 'show'])->name('logs.show');
        });

        require __DIR__ . '/web/organization.php';
        require __DIR__ . '/web/master.php';
        require __DIR__ . '/web/crm.php';
        require __DIR__ . '/web/jobs.php';
        require __DIR__ . '/web/procurement.php';
        require __DIR__ . '/web/shipment.php';
        require __DIR__ . '/web/customs.php';
        require __DIR__ . '/web/transport.php';
        require __DIR__ . '/web/finance.php';
        require __DIR__ . '/web/approval.php';
        require __DIR__ . '/web/hr.php';
        require __DIR__ . '/web/notification.php';
        require __DIR__ . '/web/inventory.php';
        require __DIR__ . '/web/biometric.php';
        require __DIR__ . '/web/reports.php';
    });
});



