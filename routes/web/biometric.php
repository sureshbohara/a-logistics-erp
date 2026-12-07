<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Biometric\BiometricController;

// ── Web UI Routes (Authenticated, CSRF Protected) ──────────
Route::prefix('biometric')->name('biometric.')->group(function () {
    Route::get('/', [BiometricController::class, 'index'])->name('index');
    Route::post('/', [BiometricController::class, 'store'])->name('store');
    Route::put('/{device}', [BiometricController::class, 'update'])->name('update');
    Route::delete('/{device}', [BiometricController::class, 'destroy'])->name('destroy');
    Route::post('/{device}/status', [BiometricController::class, 'status'])->name('status');
    

    Route::post('{device}/sync', [BiometricController::class, 'syncDevice'])->name('sync');
    Route::post('sync-to-attendance', [BiometricController::class, 'syncToAttendance'])->name('sync-to-attendance');
    Route::post('register-employee', [BiometricController::class, 'registerEmployee'])->name('register-employee');
});