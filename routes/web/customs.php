<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Customs\{
    CustomsCaseController,
    CustomsItemController,
    CustomsDocumentController,
    CustomsDeclarationController,
    CustomsDutyTaxController,
    CustomsPaymentController,
    GoodsReleaseController
};

Route::prefix('customs')->name('customs.')->group(function () {

    Route::resource('cases', CustomsCaseController::class);
    Route::post('cases/{case}/status', [CustomsCaseController::class, 'updateStatus'])->name('cases.status');

    // Scoped children
    Route::prefix('cases/{case}')->name('cases.')->group(function () {
        Route::resource('items', CustomsItemController::class)->parameters(['items' => 'item']);
        Route::resource('documents', CustomsDocumentController::class)->parameters(['documents' => 'document']);
        Route::resource('declarations', CustomsDeclarationController::class)->parameters(['declarations' => 'declaration']);
        Route::resource('duty-taxes', CustomsDutyTaxController::class)->parameters(['duty-taxes' => 'dutyTax']);
        Route::resource('payments', CustomsPaymentController::class)->parameters(['payments' => 'payment']);

        // Goods Release (one per case)
        Route::get('release', [GoodsReleaseController::class, 'show'])->name('release.show');
        Route::post('release', [GoodsReleaseController::class, 'store'])->name('release.store');
        Route::put('release', [GoodsReleaseController::class, 'update'])->name('release.update');
    });
});