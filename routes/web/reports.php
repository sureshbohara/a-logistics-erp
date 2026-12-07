<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Reports\{
    JobProfitabilityController,
    RevenueCostController,
    TransportPlController,
    InventoryValuationController,
    PayrollSummaryController,
    ReceivableAgingController,
    AttendanceSummaryController,
    PayableAgingController,
    VehicleUtilizationController
};

Route::prefix('reports')->name('reports.')->group(function () {
    // 1. Job Profitability
    Route::get('job-profitability', [JobProfitabilityController::class, 'index'])->name('job-profitability.index');
    Route::get('job-profitability/export', [JobProfitabilityController::class, 'export'])->name('job-profitability.export');

    // 2. Revenue vs Cost
    Route::get('revenue-vs-cost', [RevenueCostController::class, 'index'])->name('revenue-cost.index');

    // 3. Transport P&L
    Route::get('transport-pl', [TransportPlController::class, 'index'])->name('transport-pl.index');

    // 4. Inventory Valuation
    Route::get('inventory-valuation', [InventoryValuationController::class, 'index'])->name('inventory-valuation.index');
    Route::get('inventory-valuation/export', [InventoryValuationController::class, 'export'])->name('inventory-valuation.export');



    Route::get('payroll-summary', [PayrollSummaryController::class, 'index'])
    ->name('payroll-summary.index');

    Route::get('receivable-aging', [ReceivableAgingController::class, 'index'])
    ->name('receivable-aging.index');

    Route::get('attendance-summary', [AttendanceSummaryController::class, 'index'])
    ->name('attendance-summary.index');


     Route::get('payable-aging', [PayableAgingController::class, 'index'])
        ->name('payable-aging.index');

    Route::get('vehicle-utilization', [VehicleUtilizationController::class, 'index'])
        ->name('vehicle-utilization.index');

});