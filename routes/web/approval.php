<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Approval\{
    ApprovalWorkflowController,
    ApprovalStepController,
    ApprovalRequestController,
    ApprovalController
};

Route::prefix('approval')->name('approval.')->group(function () {

    // Workflows
    Route::resource('workflows', ApprovalWorkflowController::class);
    Route::post('workflows/{workflow}/status', [ApprovalWorkflowController::class, 'updateStatus'])->name('workflows.status');

    // Steps
    Route::prefix('workflows/{workflow}')->name('workflows.')->group(function () {
        Route::resource('steps', ApprovalStepController::class)->parameters(['steps' => 'step']);
    });

    // Requests
    Route::resource('requests', ApprovalRequestController::class);
    Route::post('requests/{approvalRequest}/cancel', [ApprovalRequestController::class, 'cancel'])->name('requests.cancel');

    // Actions
    Route::get('pending', [ApprovalController::class, 'pending'])->name('pending');
    Route::get('history', [ApprovalController::class, 'history'])->name('history');
    Route::post('requests/{approvalRequest}/decide', [ApprovalController::class, 'decide'])->name('requests.decide');
});