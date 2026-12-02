<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Master\{
    PaymentTermController,
    TaxRateController,
    LocationController,
    HsCodeController,
    ChargeCodeController,
    NumberSequenceController, 
    SettingController
};

Route::prefix('master')->name('master.')->group(function () {

    Route::resource('payment-terms', PaymentTermController::class);
    Route::post('payment-terms/{paymentTerm}/status', [PaymentTermController::class, 'updateStatus'])->name('payment-terms.status');

    Route::resource('tax-rates', TaxRateController::class);
    Route::post('tax-rates/{taxRate}/status', [TaxRateController::class, 'updateStatus'])->name('tax-rates.status');

    Route::resource('locations', LocationController::class);
    Route::post('locations/{location}/status', [LocationController::class, 'updateStatus'])->name('locations.status');

    Route::resource('hs-codes', HsCodeController::class);
    Route::post('hs-codes/{hsCode}/status', [HsCodeController::class, 'updateStatus'])->name('hs-codes.status');

    Route::resource('charge-codes', ChargeCodeController::class);
    Route::post('charge-codes/{chargeCode}/status', [ChargeCodeController::class, 'updateStatus'])->name('charge-codes.status');

    Route::resource('number-sequences', NumberSequenceController::class);

   Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
   Route::put('settings', [SettingController::class, 'update'])->name('settings.update');

   
});