<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Procurement\{
    PurchaseRequestController,
    SupplierQuotationController,
    PurchaseOrderController,
    GoodsReceiptController,
    ProcurementExpenseController
};

Route::prefix('procurement')->name('procurement.')->group(function () {

    // Purchase Requests
    Route::resource('purchase-requests', PurchaseRequestController::class);
    Route::post('purchase-requests/{purchaseRequest}/status', [PurchaseRequestController::class, 'updateStatus'])->name('purchase-requests.status');
    Route::post('purchase-requests/{purchaseRequest}/approve', [PurchaseRequestController::class, 'approve'])->name('purchase-requests.approve');

    // Supplier Quotations
    Route::resource('supplier-quotations', SupplierQuotationController::class);
    Route::post('supplier-quotations/{supplierQuotation}/status', [SupplierQuotationController::class, 'updateStatus'])->name('supplier-quotations.status');
    Route::post('supplier-quotations/{supplierQuotation}/accept', [SupplierQuotationController::class, 'accept'])->name('supplier-quotations.accept');

    // Purchase Orders
    Route::resource('purchase-orders', PurchaseOrderController::class);
    Route::post('purchase-orders/{purchaseOrder}/status', [PurchaseOrderController::class, 'updateStatus'])->name('purchase-orders.status');
    Route::post('purchase-orders/{purchaseOrder}/approve', [PurchaseOrderController::class, 'approve'])->name('purchase-orders.approve');
    Route::post('purchase-orders/{purchaseOrder}/send', [PurchaseOrderController::class, 'send'])->name('purchase-orders.send');


    Route::get('purchase-orders/{purchaseOrder}/download-pdf', [PurchaseOrderController::class, 'downloadPdf'])
    ->name('purchase-orders.download-pdf');
    Route::get('purchase-orders/{purchaseOrder}/preview-pdf', [PurchaseOrderController::class, 'previewPdf'])
    ->name('purchase-orders.preview-pdf');

    // Goods Receipts
    Route::resource('goods-receipts', GoodsReceiptController::class);
    Route::post('goods-receipts/{goodsReceipt}/confirm', [GoodsReceiptController::class, 'confirm'])->name('goods-receipts.confirm');
    

    Route::get('purchase-orders/{purchaseOrder}/items', [GoodsReceiptController::class, 'getPOItems'])
        ->name('purchase-orders.items');

    Route::post('goods-receipts/{goodsReceipt}/cancel', [GoodsReceiptController::class, 'cancel'])
    ->name('goods-receipts.cancel');

    // Procurement Expenses
    Route::resource('expenses', ProcurementExpenseController::class);
    Route::post('expenses/{expense}/approve', [ProcurementExpenseController::class, 'approve'])->name('expenses.approve');
});