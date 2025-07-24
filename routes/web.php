<?php

// Import Controllers
use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Admin\PracticeController as AdminPracticeController;
use App\Http\Controllers\Admin\SystemController as AdminSystemController;
use App\Http\Controllers\Admin\SystemSettingsController as AdminSystemSettingsController;
use App\Http\Controllers\Admin\ronewaSystemSettingController as AdminRonewaSystemSettingsController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PracticeController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\ResourceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

/*
|--------------------------------------------------------------------------
| Authenticated User Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Practice Management
    Route::resource('practices', PracticeController::class);

    // Booking Management
    Route::prefix('bookings')->name('bookings.')->group(function () {
        Route::get('pending', [BookingController::class, 'pending'])->name('pending');
        Route::get('confirmed', [BookingController::class, 'confirmed'])->name('confirmed');
        Route::get('history', [ResourceController::class, 'index'])->name('history');
    });
    Route::resource('bookings', BookingController::class);

    // Resources & Support
    Route::prefix('resources')->name('resources.')->group(function () {
        Route::get('/support', [ResourceController::class, 'support'])->name('support');
        Route::get('/documentation', [ResourceController::class, 'documentation'])->name('documentation');
        Route::get('/documentation/{slug}', [ResourceController::class, 'documentationArticle'])->name('documentation.article');
    });
    
    // Legacy route redirect (maintain backward compatibility)
    Route::get('/support', [ResourceController::class, 'support'])->name('support');
    Route::get('/documentation', [ResourceController::class, 'documentation'])->name('documentation');
    Route::get('/index', [ResourceController::class, 'index'])->name('index');
});

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    
    // User Management
    Route::resource('users', AdminUserController::class)->except(['create', 'store']);

    // Practice Management
    Route::resource('practices', AdminPracticeController::class)->only(['index', 'show', 'edit', 'destroy']);

    // Booking Management
    Route::prefix('bookings')->name('bookings.')->group(function () {
        // Status-specific views
        Route::get('status/pending', [AdminBookingController::class, 'pending'])->name('pending');
        Route::get('status/confirmed', [AdminBookingController::class, 'confirmed'])->name('confirmed');
        Route::get('status/cancelled', [AdminBookingController::class, 'cancelled'])->name('cancelled');
        Route::get('status/collected', [AdminBookingController::class, 'collected'])->name('collected');
        Route::get('status/completed', [AdminBookingController::class, 'completed'])->name('completed');
        Route::get('status/{status}', [AdminBookingController::class, 'status'])->name('status');
        
        // Summary & Reports
        Route::get('summary', [AdminBookingController::class, 'summary'])->name('summary');
        Route::get('export', [AdminBookingController::class, 'export'])->name('export');
        
        // Individual booking actions
        Route::post('{booking}/confirm', [AdminBookingController::class, 'confirm'])->name('confirm');
        Route::post('{booking}/mark-collected', [AdminBookingController::class, 'markAsCollected'])->name('mark-collected');
        Route::post('{booking}/cancel', [AdminBookingController::class, 'cancel'])->name('cancel');
        Route::patch('{booking}/status', [AdminBookingController::class, 'updateStatus'])->name('update-status');
        
        // Bulk operations
        Route::post('bulk-update', [AdminBookingController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('bulk-delete', [AdminBookingController::class, 'bulkDelete'])->name('bulk-delete');
    });
    Route::resource('bookings', AdminBookingController::class)->only(['index', 'show', 'edit', 'destroy', 'create']);

    // Analytics
    Route::prefix('analytics')->name('analytics.')->group(function () {
        Route::get('/', [AnalyticsController::class, 'index'])->name('index');
        Route::get('reports', [AnalyticsController::class, 'reports'])->name('reports');
        Route::get('export', [AnalyticsController::class, 'export'])->name('export');
    });

    // System Management
    Route::prefix('system')->name('system.')->group(function () {
        
        // System Settings
        Route::get('settings', [AdminSystemController::class, 'settings'])->name('settings');
        Route::put('settings', [AdminSystemController::class, 'updateSettings'])->name('settings.update');
        Route::post('settings/reset', [AdminSystemSettingsController::class, 'resetToDefaults'])->name('settings.reset');
        
        // Ronewa System Settings
        Route::get('ronewa', [AdminRonewaSystemSettingsController::class, 'index'])->name('ronewa.index');
        Route::put('ronewa', [AdminRonewaSystemSettingsController::class, 'update'])->name('ronewa.update');
        
        // Audit Logs
        Route::get('audit-logs', [AdminSystemController::class, 'auditLogs'])->name('audit-logs');
        Route::get('audit-logs/export', [AdminSystemController::class, 'exportAuditLogs'])->name('audit-logs.export');
        
        // System Support & Health
        Route::get('support', [AdminSystemController::class, 'support'])->name('support');
        Route::post('support/tickets', [AdminSystemController::class, 'createTicket'])->name('support.tickets.create');
        
        // System Maintenance
        Route::get('maintenance', [AdminSystemController::class, 'maintenance'])->name('maintenance');
        Route::post('maintenance/execute', [AdminSystemController::class, 'executeMaintenance'])->name('maintenance.execute');
    });

    // Legacy Settings Routes (for backward compatibility)
    Route::get('settings', [AdminSystemSettingsController::class, 'index'])->name('settings.index');
    Route::put('settings', [AdminSystemSettingsController::class, 'update'])->name('settings.update');
    Route::get('settings/ronewa', [AdminRonewaSystemSettingsController::class, 'index'])->name('settings.ronewa.index');
    Route::put('settings/ronewa', [AdminRonewaSystemSettingsController::class, 'update'])->name('settings.ronewa.update');
    
    // Legacy Audit Routes (for backward compatibility)
    Route::get('auditLogs', [AdminSystemController::class, 'auditLogs'])->name('auditLogs');
    Route::get('auditLogs/export', [AdminSystemController::class, 'exportAuditLogs'])->name('auditLogs.export');
});

/*
|--------------------------------------------------------------------------
| Include Additional Route Files
|--------------------------------------------------------------------------
*/
require __DIR__.'/auth.php';
require __DIR__.'/settings.php';