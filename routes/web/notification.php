<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Notification\{
    AlertController,
    NotificationLogController
};

Route::prefix('notifications')->name('notifications.')->group(function () {

    Route::get('recent', [AlertController::class, 'recent'])->name('recent');
    Route::post('read/{alert}', [AlertController::class, 'markRead'])->name('read');
    Route::post('read-all', [AlertController::class, 'markAllRead'])->name('read-all');

    Route::prefix('alerts')->name('alerts.')->group(function () {
        Route::get('/', [AlertController::class, 'index'])->name('index');
        Route::post('/', [AlertController::class, 'store'])->name('store');
        Route::post('mark-all-read', [AlertController::class, 'markAllRead'])->name('mark-all-read');
        Route::get('{alert}', [AlertController::class, 'show'])->name('show');
        Route::delete('{alert}', [AlertController::class, 'destroy'])->name('destroy');
        Route::post('{alert}/mark-read', [AlertController::class, 'markRead'])->name('mark-read');
    });

    Route::resource('logs', NotificationLogController::class)->only(['index', 'show']);
});