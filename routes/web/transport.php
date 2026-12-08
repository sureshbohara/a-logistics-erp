<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Transport\{
    VehicleController,
    DriverController,
    TripController,
    TripStopController,
    VehicleAssignmentController,
    FuelRecordController,
    VehicleMaintenanceController,
    TransportationExpenseController,
    CarryingOperationController,
    CarryingAssignmentController,
    CarryingExpenseController
};

Route::prefix('transport')->name('transport.')->group(function () {

 
    Route::resource('vehicles', VehicleController::class);
    Route::post('vehicles/{vehicle}/status', [VehicleController::class, 'updateStatus'])->name('vehicles.status');

    Route::resource('drivers', DriverController::class);
    Route::post('drivers/{driver}/status', [DriverController::class, 'updateStatus'])->name('drivers.status');

 
    Route::resource('trips', TripController::class);
    Route::post('trips/{trip}/status', [TripController::class, 'updateStatus'])->name('trips.status');

    Route::get('trips/{trip}/download-pdf', [TripController::class, 'downloadPdf'])->name('trips.download-pdf');
    Route::get('trips/{trip}/preview-pdf', [TripController::class, 'previewPdf'])->name('trips.preview-pdf');


    Route::prefix('trips/{trip}')->name('trips.')->group(function () {
        Route::resource('stops', TripStopController::class)->parameters(['stops' => 'stop'])->only(['store', 'update', 'destroy']);
        Route::resource('fuel-records', FuelRecordController::class)->parameters(['fuel-records' => 'fuelRecord'])->only(['store', 'update', 'destroy']);
    });


    Route::resource('carrying', CarryingOperationController::class); 
    Route::post('carrying/{carrying}/status', [CarryingOperationController::class, 'updateStatus'])->name('carrying.status');

 
    Route::prefix('carrying/{carrying}')->name('carrying.')->group(function () {
        Route::resource('assignments', CarryingAssignmentController::class)
            ->parameters(['assignments' => 'assignment'])
            ->only(['store', 'update', 'destroy']);
            
        Route::resource('expenses', CarryingExpenseController::class)
            ->parameters(['expenses' => 'expense'])
            ->only(['store', 'update', 'destroy']);
    });


    Route::resource('vehicle-assignments', VehicleAssignmentController::class);
    Route::post('vehicle-assignments/{vehicleAssignment}/release', [VehicleAssignmentController::class, 'release'])->name('vehicle-assignments.release');

    Route::resource('maintenance', VehicleMaintenanceController::class);
    Route::post('maintenance/{maintenance}/status', [VehicleMaintenanceController::class, 'updateStatus'])->name('maintenance.status');

    Route::resource('expenses', TransportationExpenseController::class);
    Route::post('expenses/{expense}/approve', [TransportationExpenseController::class, 'approve'])->name('expenses.approve');

});