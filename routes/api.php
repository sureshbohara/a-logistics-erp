<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Biometric\BiometricController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// ── Biometric Device Webhooks (No CSRF Protection) ─────────
Route::prefix('biometric')->name('api.biometric.')->group(function () {
    Route::post('device/register', [BiometricController::class, 'deviceRegister']);
    Route::post('attendance/push', [BiometricController::class, 'attendancePush']);
    Route::post('biometric/push', [BiometricController::class, 'biometricDataPush']);
});