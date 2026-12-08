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
    VehicleUtilizationController,
    GeneralLedgerController,
    TrialBalanceController,
    VatSummaryController,
    BalanceSheetController,
    CustomerStatementController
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


    Route::get('general-ledger', [GeneralLedgerController::class, 'index'])
        ->name('general-ledger.index');
    Route::get('general-ledger/export', [GeneralLedgerController::class, 'export'])->name('general-ledger.export');



    Route::get('trial-balance', [TrialBalanceController::class, 'index'])
        ->name('trial-balance.index');
    Route::get('trial-balance/export', [TrialBalanceController::class, 'export'])
        ->name('trial-balance.export');


    Route::get('vat-summary', [VatSummaryController::class, 'index'])
        ->name('vat-summary.index');
    Route::get('vat-summary/export', [VatSummaryController::class, 'export'])
        ->name('vat-summary.export');


    Route::get('balance-sheet', [BalanceSheetController::class, 'index'])
        ->name('balance-sheet.index');
        
    Route::get('balance-sheet/export', [BalanceSheetController::class, 'export'])
        ->name('balance-sheet.export');


     Route::get('customer-statement', [CustomerStatementController::class, 'index'])
        ->name('customer-statement.index');
        
    Route::get('customer-statement/export', [CustomerStatementController::class, 'export'])
        ->name('customer-statement.export');
        
    Route::get('customer-statement/{customer}/pdf', [CustomerStatementController::class, 'pdf'])
        ->name('customer-statement.pdf');

});