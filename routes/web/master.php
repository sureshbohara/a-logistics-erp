<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Master\{
    PaymentTermController,
    TaxRateController,
    LocationController,
    HsCodeController,
    ChargeCodeController,
    NumberSequenceController, 
    SettingController,
    DocumentController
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


   Route::prefix('documents')->name('documents.')->group(function () {
    Route::get('/', [DocumentController::class, 'index'])->name('index');
    Route::get('{document}/download', [DocumentController::class, 'download'])->name('download');
    Route::get('{document}/preview', [DocumentController::class, 'preview'])->name('preview');
    Route::delete('{document}', [DocumentController::class, 'destroy'])->name('destroy');
 });

   
});