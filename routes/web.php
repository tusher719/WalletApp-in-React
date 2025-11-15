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

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Dashboard Route
    // Route::get('dashboard', [DashboardController::class, 'dashboardIndex'])->name('dashboard');


    Route::resource('walletcat', CategoryController::class)->middleware('auth');
    Route::resource('walletsubcat', SubCatController::class)->middleware('auth');
    Route::resource('/wallettags', TagController::class)->middleware('auth');


    // Color Routes
    Route::get('/colors/all', [ColorController::class, 'ColorIndex'])->name('colors.index');
    Route::get('/colors/create', [ColorController::class, 'ColorCreate'])->name('colors.create');
    Route::post('/colors/store', [ColorController::class, 'ColorStore'])->name('colors.store');
    Route::get('/colors/{id}/edit', [ColorController::class, 'ColorEdit'])->name('colors.edit');
    Route::get('/colors/{id}', [ColorController::class, 'ColorShow'])->name('colors.show');
    Route::post('/colors/{id}/update', [ColorController::class, 'ColorUpdate'])->name('colors.update');
    Route::delete('/colors/{id}', [ColorController::class, 'destroy'])->name('colors.destroy');



    // Wallet Transactions
    Route::get('/transactions', [TransactionController::class, 'index'])->name('transactions.index');
    Route::post('/transactions', [TransactionController::class, 'store'])->name('transactions.store');
    Route::put('/transactions/{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
    Route::delete('/transactions/{transaction}', [TransactionController::class, 'destroy'])->name('transactions.destroy');

    // Transaction History - CRITICAL: Use TransactionHistoryController
    Route::post('/transactions/history', [TransactionHistoryController::class, 'store'])->name('transactions.history.store');
    Route::put('/transactions/history/{history}', [TransactionHistoryController::class, 'update'])->name('transactions.history.update');
    Route::delete('/transactions/history/{history}', [TransactionHistoryController::class, 'destroy'])->name('transactions.history.destroy');
    });

    // Account
    // web.php
    Route::prefix('account')->group(function () {
        Route::get('/index', [AccountController::class, 'Index'])->name('account.index');
        Route::post('/store', [AccountController::class, 'Store'])->name('account.store');
        Route::get('/activity/{slug}', [AccountController::class, 'Show'])->name('account.activity');
        Route::put('/update/{slug}', [AccountController::class, 'Update'])->name('account.update'); // ✅ POST থেকে PUT
        Route::delete('/destroy/{slug}', [AccountController::class, 'Destroy'])->name('account.destroy');
    });

    // Records Routes
    Route::prefix('wallets')->group(function () {
        Route::get('/records', [RecordsController::class, 'index'])->name('record.index');
        Route::get('/records/create', [RecordsController::class, 'create'])->name('record.create');
        Route::post('/records', [RecordsController::class, 'store'])->name('record.store');
        Route::get('/records/{record}', [RecordsController::class, 'show'])->name('record.show');
        Route::get('/records/{record}/edit', [RecordsController::class, 'edit'])->name('record.edit');
        Route::put('/records/{record}', [RecordsController::class, 'update'])->name('record.update');
        Route::delete('/records/{record}', [RecordsController::class, 'destroy'])->name('record.destroy');

        // Bulk actions
        Route::post('/records/bulk-delete', [RecordsController::class, 'bulkDelete'])->name('record.bulk-delete');
        Route::get('/records/export/{format}', [RecordsController::class, 'export'])->name('record.export');
    });




    // ============================================
    // TASK LISTS
    // ============================================
    Route::get('/tasklists', [TaskListController::class, 'index'])->name('tasklists.index');
    Route::post('/tasklists', [TaskListController::class, 'store'])->name('tasklists.store');
    Route::put('/tasklists/{tasklist}', [TaskListController::class, 'update'])->name('tasklists.update');
    Route::delete('/tasklists/{tasklist}', [TaskListController::class, 'destroy'])->name('tasklists.destroy');
    Route::post('/tasklists/{tasklist}/toggle-star', [TaskListController::class, 'toggleStar'])->name('tasklists.toggle-star');

    // ============================================
    // TASKS
    // ============================================
    Route::get('/tasks', [TaskController::class, 'index'])->name('tasks.index');
    Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
    Route::put('/tasks/{task}', [TaskController::class, 'update'])->name('tasks.update');
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');



// Route::resource('/wallettransactions', TransactionController::class)->middleware('auth');

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
