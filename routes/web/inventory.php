<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Inventory\InventoryController;

Route::prefix('inventory')->name('inventory.')->group(function () {
    Route::get('/', [InventoryController::class, 'index'])->name('index');
    Route::post('/adjust', [InventoryController::class, 'adjustStock'])->name('adjust');
    Route::get('items/{id}/transactions', [InventoryController::class, 'getTransactions'])->name('items.transactions');
});