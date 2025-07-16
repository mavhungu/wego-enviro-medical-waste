<?php

use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Admin\PracticeController as AdminPracticeController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PracticeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // User routes
    Route::resource('practices', PracticeController::class);
    Route::resource('bookings', BookingController::class);

    // Admin routes
    Route::prefix('admin')->name('admin.')->middleware(['auth','admin'])->group(function () {
        Route::resource('users', AdminUserController::class)->except(['create', 'store']);
        Route::resource('bookings', AdminBookingController::class)->only(['index', 'show', 'edit', 'delete']);
        Route::resource('practices',AdminPracticeController::class)->only(['index','show', 'edit', 'delete']);
        Route::patch('bookings/{booking}/status', [AdminBookingController::class, 'updateStatus'])->name('bookings.update-status');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
