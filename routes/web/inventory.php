<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Inventory\{
    InventoryController,
    WarehouseController,
    MaterialIssueController,
    StockTransferController
};

Route::prefix('inventory')->name('inventory.')->group(function () {
    
    // ═══════════════════════════════════════════════════════════
    // STOCK OVERVIEW (Inventory Items)
    // ═══════════════════════════════════════════════════════════
    Route::get('/', [InventoryController::class, 'index'])
        ->name('index');
        
    Route::post('/adjust', [InventoryController::class, 'adjustStock'])
        ->name('adjust');
        
    Route::get('/items/{id}/transactions', [InventoryController::class, 'getTransactions'])
        ->name('items.transactions');

    // ═══════════════════════════════════════════════════════════
    // WAREHOUSES
    // ═══════════════════════════════════════════════════════════
    Route::post('/warehouses/{warehouse}/toggle-status', [WarehouseController::class, 'toggleStatus'])
        ->name('warehouses.toggle-status');
        
    Route::resource('warehouses', WarehouseController::class);

    // ═══════════════════════════════════════════════════════════
    // MATERIAL ISSUES
    // ═══════════════════════════════════════════════════════════
    Route::get('/material-issues/warehouse/{warehouseId}/items', [MaterialIssueController::class, 'getInventoryItems'])
        ->name('material-issues.warehouse-items');
        
    Route::resource('material-issues', MaterialIssueController::class);

    // ═══════════════════════════════════════════════════════════
    // STOCK TRANSFERS
    // ═══════════════════════════════════════════════════════════
    Route::post('/stock-transfers/{stockTransfer}/receive', [StockTransferController::class, 'receive'])
        ->name('stock-transfers.receive');
        
    Route::get('/stock-transfers/warehouse/{warehouseId}/items', [StockTransferController::class, 'getInventoryItems'])
        ->name('stock-transfers.warehouse-items');
        
    Route::resource('stock-transfers', StockTransferController::class);
});