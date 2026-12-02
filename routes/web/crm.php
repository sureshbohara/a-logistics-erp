<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CRM\{
    CustomerController,
    CustomerContactController,
    CustomerAddressController,
    CustomerDocumentController,
    SupplierController,
    SupplierContactController,
    SupplierServiceController,
    SupplierDocumentController,
    LeadController,
    FollowUpController,
    CustomerQuotationController
};

Route::prefix('crm')->name('crm.')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | CUSTOMERS
    |--------------------------------------------------------------------------
    */
    Route::resource('customers', CustomerController::class);
    Route::post('customers/{customer}/status', [CustomerController::class, 'updateStatus'])
        ->name('customers.status');

    Route::prefix('customers/{customer}')->name('customers.')->group(function () {
        Route::resource('contacts', CustomerContactController::class)
            ->parameters(['contacts' => 'contact'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('addresses', CustomerAddressController::class)
            ->parameters(['addresses' => 'address'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('documents', CustomerDocumentController::class)
            ->parameters(['documents' => 'document'])
            ->except(['index', 'create', 'edit', 'show']);
    });

    /*
    |--------------------------------------------------------------------------
    | SUPPLIERS
    |--------------------------------------------------------------------------
    */
    Route::resource('suppliers', SupplierController::class);
    Route::post('suppliers/{supplier}/status', [SupplierController::class, 'updateStatus'])
        ->name('suppliers.status');

    Route::prefix('suppliers/{supplier}')->name('suppliers.')->group(function () {
        Route::resource('contacts', SupplierContactController::class)
            ->parameters(['contacts' => 'contact'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('services', SupplierServiceController::class)
            ->parameters(['services' => 'service'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('documents', SupplierDocumentController::class)
            ->parameters(['documents' => 'document'])
            ->except(['index', 'create', 'edit', 'show']);
    });

    /*
    |--------------------------------------------------------------------------
    | LEADS
    |--------------------------------------------------------------------------
    */
    Route::resource('leads', LeadController::class);
    Route::post('leads/{lead}/status', [LeadController::class, 'updateStatus'])
        ->name('leads.status');
    Route::post('leads/{lead}/convert', [LeadController::class, 'convert'])
        ->name('leads.convert');

    /*
    |--------------------------------------------------------------------------
    | FOLLOW-UPS
    |--------------------------------------------------------------------------
    */
    Route::resource('follow-ups', FollowUpController::class)
        ->except(['create', 'edit', 'show']);
    Route::post('follow-ups/{followUp}/complete', [FollowUpController::class, 'complete'])
        ->name('follow-ups.complete');

    /*
    |--------------------------------------------------------------------------
    | CUSTOMER QUOTATIONS  
    |--------------------------------------------------------------------------
    */
    Route::resource('customer-quotations', CustomerQuotationController::class);
    Route::post('customer-quotations/{customerQuotation}/status', [CustomerQuotationController::class, 'updateStatus'])
        ->name('customer-quotations.status');
    Route::post('customer-quotations/{customerQuotation}/convert', [CustomerQuotationController::class, 'convert'])
        ->name('customer-quotations.convert');
});