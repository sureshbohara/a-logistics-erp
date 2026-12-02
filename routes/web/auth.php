<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\{
    LoginController, RegisterController, PasswordController, ProfileController,
    TenantController, UserController, RoleController
};

Route::middleware('guest')->group(function () {
    Route::get('login', [LoginController::class, 'show'])->name('login');
    Route::post('login', [LoginController::class, 'userLogin']);
    Route::get('register', [RegisterController::class, 'show'])->name('register');
    Route::post('register', [RegisterController::class, 'store']);
    Route::get('forgot-password', [PasswordController::class, 'showForgot'])->name('password.request');
    Route::post('forgot-password', [PasswordController::class, 'sendReset'])->name('password.email');
    Route::get('reset-password/{token}', [PasswordController::class, 'showReset'])->name('password.reset');
    Route::post('reset-password', [PasswordController::class, 'reset'])->name('password.update');
});

Route::middleware('auth')->group(function () {

    Route::post('logout', [LoginController::class, 'userLogout'])->name('logout'); 

    Route::prefix('profile')->name('profile.')->group(function () {
        Route::get('/', [ProfileController::class, 'editProfile'])->name('edit');
        Route::put('/', [ProfileController::class, 'updateProfile'])->name('update');
        
        Route::get('/password', [ProfileController::class, 'showChangePassword'])->name('password');
        Route::put('/password', [ProfileController::class, 'changePassword'])->name('password.update');
    });

    Route::resource('tenants', TenantController::class);
    Route::resource('users', UserController::class);
    Route::resource('roles', RoleController::class);

    Route::post('tenants/{tenant}/status', [TenantController::class, 'updateStatus'])->name('tenants.status');
    Route::post('users/{user}/status', [UserController::class, 'updateStatus'])->name('users.status');
    Route::post('roles/{role}/status', [RoleController::class, 'updateStatus'])->name('roles.status');

});