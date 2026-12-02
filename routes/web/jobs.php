<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Jobs\{
    JobController,
    JobAssignmentController,
    JobServiceController,
    JobNoteController,
    JobDocumentController,
    JobClosureController,
    JobCostController,
    JobRevenueController,
    JobChecklistController
};

Route::prefix('jobs')->name('jobs.')->group(function () {

    // Job parent
    Route::get('/', [JobController::class, 'index'])->name('index');
    Route::get('/create', [JobController::class, 'create'])->name('create');
    Route::post('/', [JobController::class, 'store'])->name('store');
    Route::get('/{job}', [JobController::class, 'show'])->name('show');
    Route::get('/{job}/edit', [JobController::class, 'edit'])->name('edit');
    Route::put('/{job}', [JobController::class, 'update'])->name('update');
    Route::delete('/{job}', [JobController::class, 'destroy'])->name('destroy');
    Route::post('/{job}/status', [JobController::class, 'updateStatus'])->name('status');

    // Nested resources (modal-based — no index/create/edit/show)
    Route::prefix('{job}')->name('')->group(function () {

        Route::resource('assignments', JobAssignmentController::class)
            ->parameters(['assignments' => 'assignment'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('services', JobServiceController::class)
            ->parameters(['services' => 'service'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('notes', JobNoteController::class)
            ->parameters(['notes' => 'note'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('documents', JobDocumentController::class)
            ->parameters(['documents' => 'document'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('costs', JobCostController::class)
            ->parameters(['costs' => 'cost'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('revenues', JobRevenueController::class)
            ->parameters(['revenues' => 'revenue'])
            ->except(['index', 'create', 'edit', 'show']);

        Route::resource('checklists', JobChecklistController::class)
            ->parameters(['checklists' => 'checklist'])
            ->except(['index', 'create', 'edit', 'show']);

        // Job Closure (singleton)
        Route::get('closure', [JobClosureController::class, 'show'])->name('closures.show');
        Route::post('closure', [JobClosureController::class, 'store'])->name('closures.store');
        Route::put('closure', [JobClosureController::class, 'update'])->name('closures.update');
        Route::post('closure/verify-finance', [JobClosureController::class, 'verifyFinance'])->name('closures.verify-finance');
        Route::post('closure/verify-operations', [JobClosureController::class, 'verifyOperations'])->name('closures.verify-operations');
    });
});