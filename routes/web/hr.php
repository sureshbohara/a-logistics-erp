<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HR\{
    SalaryComponentController,
    EmployeeSalaryController,
    EmployeeBankDetailController,
    LeaveTypeController,
    LeaveBalanceController,
    LeaveRequestController,
    HolidayController,
    AttendanceController,
    WorkingHourController
};

Route::prefix('hr')->name('hr.')->group(function () {

    // Salary Components
    Route::resource('salary-components', SalaryComponentController::class);


    // Employee Salaries
    Route::resource('employee-salaries', EmployeeSalaryController::class);

    // Employee Bank Details
    Route::resource('employee-bank-details', EmployeeBankDetailController::class);

    // Leave Types
    Route::resource('leave-types', LeaveTypeController::class);
    Route::post('leave-types/{leaveType}/status', [LeaveTypeController::class, 'updateStatus'])->name('leave-types.status');

    // Leave Balances
    Route::resource('leave-balances', LeaveBalanceController::class);

    // Leave Requests
    Route::resource('leave-requests', LeaveRequestController::class);
    Route::post('leave-requests/{leaveRequest}/approve', [LeaveRequestController::class, 'approve'])->name('leave-requests.approve');
    Route::post('leave-requests/{leaveRequest}/reject', [LeaveRequestController::class, 'reject'])->name('leave-requests.reject');

    // Holidays
    Route::resource('holidays', HolidayController::class);

    // Attendances
    Route::resource('attendances', AttendanceController::class);
    Route::post('attendances/check-in', [AttendanceController::class, 'checkIn'])->name('attendances.check-in');
    Route::post('attendances/check-out', [AttendanceController::class, 'checkOut'])->name('attendances.check-out');

    Route::resource('working-hours', WorkingHourController::class)->only(['index', 'update']);
});