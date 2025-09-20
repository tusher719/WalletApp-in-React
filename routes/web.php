<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TaskListController;
use App\Http\Controllers\Wallet\AccountController;
use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\ColorController;
use App\Http\Controllers\Wallet\SubCatController;
use App\Http\Controllers\Wallet\TagController;
use App\Http\Controllers\Wallet\TransactionController;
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
    Route::get('/transactions', [TransactionController::class, 'TransactionIndex'])->name('transactions.index');
    Route::post('/transactions/store', [TransactionController::class, 'TransactionStore'])->name('transactions.store');
    Route::get('/transactions/{id}/edit', [TransactionController::class, 'TransactionEdit'])->name('transactions.edit');
    Route::put('/transactions/{id}/update', [TransactionController::class, 'TransactionUpdate'])->name('transactions.update');
    Route::get('/transactions/{id}', [TransactionController::class, 'TransactionShow'])->name('transactions.show');
    Route::delete('/transactions/{id}', [TransactionController::class, 'destroy'])->name('transactions.destroy');
    Route::get('/transactions/history/{id}', [TransactionController::class, 'TransactionHistory'])->name('transactions.history');
    Route::post('/transactions/history/store', [TransactionController::class, 'TransactionHistoryStore'])->name('transactions.history.store');
    Route::put('/transactions/history/{id}', [TransactionController::class, 'TransactionHistoryUpdate'])->name('transactions.history.update');
    Route::delete('/transactions/history/{id}', [TransactionController::class, 'TransactionHistoryDestroy'])->name('transactions.history.destroy');

    // Record Account
    Route::prefix('account')->group(function () {
        Route::get('/index', [AccountController::class, 'Index'])->name('account.index');
        Route::post('/store', [AccountController::class, 'Store'])->name('account.store');
        Route::get('/activity/{slug}', [AccountController::class, 'Show'])->name('account.activity');
    });



    // Task & List Routes
    Route::get('/tasklists', [TaskListController::class, 'index'])->name('tasklists.index');
    Route::post('/tasklists/store', [TaskListController::class, 'store'])->name('tasklists.store');
    Route::get('/tasklists/{id}/edit', [TaskListController::class, 'edit'])->name('tasklists.edit');
    Route::put('/tasklists/{id}/update', [TaskListController::class, 'update'])->name('tasklists.update');
    Route::get('/tasklists/{id}', [TaskListController::class, 'show'])->name('tasklists.show');
    Route::delete('/tasklists/{id}', [TaskListController::class, 'destroy'])->name('tasklists.destroy');

    // Task Routes
    Route::get('/tasks', [TaskController::class, 'TasksIndex'])->name('tasks.index');
    Route::post('/tasks/store', [TaskController::class, 'TasksStore'])->name('tasks.store');
    Route::get('/tasks/{id}/edit', [TaskController::class, 'TasksEdit'])->name('tasks.edit');
    Route::put('/tasks/{id}/update', [TaskController::class, 'TasksUpdate'])->name('tasks.update');
    Route::get('/tasks/{id}', [TaskController::class, 'TasksShow'])->name('tasks.show');
    Route::delete('/tasks/{id}', [TaskController::class, 'TasksDestroy'])->name('tasks.destroy');
});


// Route::resource('/wallettransactions', TransactionController::class)->middleware('auth');

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
