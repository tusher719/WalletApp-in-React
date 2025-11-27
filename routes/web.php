<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TaskListController;
use App\Http\Controllers\Wallet\AccountController;
use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\ColorController;
use App\Http\Controllers\Wallet\RecordsController;
use App\Http\Controllers\Wallet\SubCatController;
use App\Http\Controllers\Wallet\TagController;
use App\Http\Controllers\Wallet\TransactionController;
use App\Http\Controllers\Wallet\TransactionHistoryController;
use App\Http\Controllers\WalletsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================
// PUBLIC ROUTES
// ============================================
Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// ============================================
// AUTHENTICATED ROUTES
// ============================================
Route::middleware(['auth', 'verified'])->group(function () {

    // Dashboard
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Wallet Categories, Subcategories, Tags
    Route::resource('walletcat', CategoryController::class);
    Route::resource('walletsubcat', SubCatController::class);
    Route::resource('/wallettags', TagController::class);

    // Color Routes
    Route::prefix('colors')->name('colors.')->group(function () {
        Route::get('/all', [ColorController::class, 'ColorIndex'])->name('index');
        Route::get('/create', [ColorController::class, 'ColorCreate'])->name('create');
        Route::post('/store', [ColorController::class, 'ColorStore'])->name('store');
        Route::get('/{id}/edit', [ColorController::class, 'ColorEdit'])->name('edit');
        Route::get('/{id}', [ColorController::class, 'ColorShow'])->name('show');
        Route::post('/{id}/update', [ColorController::class, 'ColorUpdate'])->name('update');
        Route::delete('/{id}', [ColorController::class, 'destroy'])->name('destroy');
    });

    // Wallet Transactions
    Route::prefix('transactions')->name('transactions.')->group(function () {
        Route::get('/', [TransactionController::class, 'index'])->name('index');
        Route::post('/', [TransactionController::class, 'store'])->name('store');
        Route::put('/{transaction}', [TransactionController::class, 'update'])->name('update');
        Route::delete('/{transaction}', [TransactionController::class, 'destroy'])->name('destroy');

        // Transaction History
        Route::prefix('history')->name('history.')->group(function () {
            Route::post('/', [TransactionHistoryController::class, 'store'])->name('store');
            Route::put('/{history}', [TransactionHistoryController::class, 'update'])->name('update');
            Route::delete('/{history}', [TransactionHistoryController::class, 'destroy'])->name('destroy');
        });
    });

    // Account Routes
    Route::prefix('account')->name('account.')->group(function () {
        Route::get('/index', [AccountController::class, 'Index'])->name('index');
        Route::post('/store', [AccountController::class, 'Store'])->name('store');
        Route::get('/activity/{slug}', [AccountController::class, 'Show'])->name('activity');
        Route::put('/update/{slug}', [AccountController::class, 'Update'])->name('update');
        Route::delete('/destroy/{slug}', [AccountController::class, 'Destroy'])->name('destroy');
    });

    // Records Routes
    Route::prefix('wallets')->group(function () {
        // Specific routes BEFORE dynamic routes
        Route::get('/records/export/{format}', [RecordsController::class, 'export'])->name('record.export');
        Route::post('/records/bulk-delete', [RecordsController::class, 'bulkDelete'])->name('record.bulk-delete');

        // Main CRUD routes
        Route::get('/records', [RecordsController::class, 'index'])->name('record.index');
        Route::post('/records', [RecordsController::class, 'store'])->name('record.store');
        Route::get('/records/{record}', [RecordsController::class, 'show'])->name('record.show');
        Route::put('/records/{record}', [RecordsController::class, 'update'])->name('record.update');
        Route::delete('/records/{record}', [RecordsController::class, 'destroy'])->name('record.destroy');
    });

    // Task Lists
    Route::prefix('tasklists')->name('tasklists.')->group(function () {
        Route::get('/', [TaskListController::class, 'index'])->name('index');
        Route::post('/', [TaskListController::class, 'store'])->name('store');
        Route::put('/{tasklist}', [TaskListController::class, 'update'])->name('update');
        Route::delete('/{tasklist}', [TaskListController::class, 'destroy'])->name('destroy');
        Route::post('/{tasklist}/toggle-star', [TaskListController::class, 'toggleStar'])->name('toggle-star');
    });

    // Tasks
    Route::prefix('tasks')->name('tasks.')->group(function () {
        Route::get('/', [TaskController::class, 'index'])->name('index');
        Route::post('/', [TaskController::class, 'store'])->name('store');
        Route::put('/{task}', [TaskController::class, 'update'])->name('update');
        Route::delete('/{task}', [TaskController::class, 'destroy'])->name('destroy');
    });

    // Wallets
    Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

}); // ✅ CLOSING BRACKET FOR AUTH MIDDLEWARE

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
