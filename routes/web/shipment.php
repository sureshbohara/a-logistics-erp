<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Shipment\{
    ShipmentController,
    ShipmentRouteController,
    ShipmentBookingController,
    AirFreightDetailController,
    SeaFreightDetailController,
    LandFreightDetailController,
    ShipmentContainerController,
    ShipmentPackageController,
    ShipmentTrackingController,
    FreightCostController,
    ShipmentDocumentController,
    FreightRateController
};

Route::prefix('shipment')->name('shipment.')->group(function () {

    Route::get('/', [ShipmentController::class, 'index'])->name('index');
    Route::get('/create', [ShipmentController::class, 'create'])->name('create');
    Route::post('/', [ShipmentController::class, 'store'])->name('store');
    Route::get('/{shipment}', [ShipmentController::class, 'show'])->name('show');
    Route::get('/{shipment}/edit', [ShipmentController::class, 'edit'])->name('edit');
    Route::put('/{shipment}', [ShipmentController::class, 'update'])->name('update');
    Route::delete('/{shipment}', [ShipmentController::class, 'destroy'])->name('destroy');
    Route::post('/{shipment}/status', [ShipmentController::class, 'updateStatus'])->name('status');

    // Scoped children
    Route::prefix('{shipment}')->name('')->group(function () {
        Route::resource('routes', ShipmentRouteController::class);
        Route::resource('bookings', ShipmentBookingController::class);
        Route::resource('containers', ShipmentContainerController::class);
        Route::resource('packages', ShipmentPackageController::class);
        Route::resource('trackings', ShipmentTrackingController::class);
        
        Route::resource('costs', FreightCostController::class);
        
   
        Route::post('costs/{cost}/approve', [FreightCostController::class, 'approve'])->name('costs.approve');
        
        Route::resource('documents', ShipmentDocumentController::class);
        Route::resource('air-freight-details', AirFreightDetailController::class);
        Route::resource('sea-freight-details', SeaFreightDetailController::class);
        Route::resource('land-freight-details', LandFreightDetailController::class);
    });


    Route::resource('rates', FreightRateController::class);
    Route::post('rates/{rate}/status', [FreightRateController::class, 'updateStatus'])->name('rates.status');
});