<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Organization\{
    BranchController,
    DepartmentController,
    DesignationController,
    EmployeeController,
    EmployeeDocumentController,
    CurrencyController,
    CountryController,
    ExchangeRateController,
    BranchTransferController
};

Route::prefix('organization')->name('organization.')->group(function () {

    // Branches
    Route::resource('branches', BranchController::class);
    Route::post('branches/{branch}/status', [BranchController::class, 'updateStatus'])->name('branches.status');

    // Departments
    Route::resource('departments', DepartmentController::class);
    Route::post('departments/{department}/status', [DepartmentController::class, 'updateStatus'])->name('departments.status');

    // Designations
    Route::resource('designations', DesignationController::class);
    Route::post('designations/{designation}/status', [DesignationController::class, 'updateStatus'])->name('designations.status');

    // Employees
    Route::resource('employees', EmployeeController::class);
    Route::post('employees/{employee}/status', [EmployeeController::class, 'updateStatus'])->name('employees.status');

    // Employee Documents
    Route::resource('employee-documents', EmployeeDocumentController::class)->only(['index', 'store', 'update', 'destroy']);

    // Currency
    Route::resource('currencies', CurrencyController::class);
    Route::post('currencies/{currency}/status', [CurrencyController::class, 'updateStatus'])->name('currencies.status');

    // Country
    Route::resource('countries', CountryController::class);
    Route::post('countries/{country}/status', [CountryController::class, 'updateStatus'])->name('countries.status');

    // Exchange Rates
    Route::resource('exchange-rates', ExchangeRateController::class);

    // Branch Transfers
    Route::resource('branch-transfers', BranchTransferController::class);
    Route::post('branch-transfers/{branchTransfer}/approve', [BranchTransferController::class, 'approve'])->name('branch-transfers.approve');
    Route::post('branch-transfers/{branchTransfer}/receive', [BranchTransferController::class, 'receive'])->name('branch-transfers.receive');
});