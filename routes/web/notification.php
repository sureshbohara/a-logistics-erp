<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Notification\{
    AlertController,
    NotificationLogController
};

Route::prefix('notifications')->name('notifications.')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Alerts
    |--------------------------------------------------------------------------
    | NOTE: 'mark-all-read' MUST be defined BEFORE 'alerts/{alert}' 
    |       to prevent the wildcard {alert} from capturing "mark-all-read".
    */
    Route::prefix('alerts')->name('alerts.')->group(function () {
        // Static routes FIRST
        Route::get('/', [AlertController::class, 'index'])->name('index');
        Route::post('/', [AlertController::class, 'store'])->name('store');
        Route::post('mark-all-read', [AlertController::class, 'markAllRead'])->name('mark-all-read');

        // Dynamic routes AFTER
        Route::get('{alert}', [AlertController::class, 'show'])->name('show');
        Route::delete('{alert}', [AlertController::class, 'destroy'])->name('destroy');
        Route::post('{alert}/mark-read', [AlertController::class, 'markRead'])->name('mark-read');
    });

    /*
    |--------------------------------------------------------------------------
    | Notification Logs (read-only)
    |--------------------------------------------------------------------------
    */
    Route::resource('logs', NotificationLogController::class)->only(['index', 'show']);
});