<?php

use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\SubCatController;
use App\Http\Controllers\Wallet\TagController;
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
});

Route::resource('walletcat', CategoryController::class)->middleware('auth');
Route::resource('walletsubcat', SubCatController::class)->middleware('auth');
Route::resource('/wallettags', TagController::class)->middleware('auth');

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
