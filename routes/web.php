<?php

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
    Route::get('/colors/search', [ColorController::class, 'search'])->name('colors.search');



    // Wallet Transactions
    Route::get('/transactions', [TransactionController::class, 'TransactionIndex'])->name('transactions.index');
    Route::post('/transactions/store', [TransactionController::class, 'TransactionStore'])->name('transactions.store');
    Route::get('/transactions/{id}/edit', [TransactionController::class, 'TransactionEdit'])->name('transactions.edit');
    Route::post('/transactions/{id}/update', [TransactionController::class, 'TransactionUpdate'])->name('transactions.update');
    Route::get('/transactions/{id}', [TransactionController::class, 'TransactionShow'])->name('transactions.show');
    Route::delete('/transactions/{id}', [TransactionController::class, 'destroy'])->name('transactions.destroy');
});


// Route::resource('/wallettransactions', TransactionController::class)->middleware('auth');

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
