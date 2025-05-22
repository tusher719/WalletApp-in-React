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
});

Route::resource('walletcat', CategoryController::class)->middleware('auth');
Route::resource('walletsubcat', SubCatController::class)->middleware('auth');
Route::resource('/wallettags', TagController::class)->middleware('auth');

Route::get('/colors', [ColorController::class, 'ColorIndex'])->name('colors.index');
Route::get('/colors/create', [ColorController::class, 'ColorCreate'])->name('colors.create');
Route::post('/colors/store', [ColorController::class, 'ColorStore'])->name('colors.store');
Route::get('/colors/{id}/edit', [ColorController::class, 'ColorEdit'])->name('colors.edit');
Route::get('/colors/{id}', [ColorController::class, 'ColorShow'])->name('colors.show');
Route::post('/colors/{id}/update', [ColorController::class, 'ColorUpdate'])->name('colors.update');
Route::delete('/colors/{id}', [ColorController::class, 'destroy'])->name('colors.destroy');
Route::get('/colors/search', [ColorController::class, 'search'])->name('colors.search');
// Route::controller(ColorController::class)->group(function () {
//     Route::get('/all/colors', 'AllColor')->name('all.admin');
//     Route::get('/add/colors', 'AddColor')->name('add.admin');
//     Route::post('/store/colors', 'StoreColor')->name('store.admin');
//     Route::get('/edit/colors/{id}', 'EditColor')->name('edit.admin');
//     Route::post('/update/colors/{id}', 'UpdateColor')->name('update.admin');
//     Route::get('/delete/colors/{id}', 'DeleteColors')->name('delete.admin');
// });

// Route::prefix('admin')->controller(ColorController::class)->group(function () {
//     Route::get('/all/colors', 'AllColor')->name('all.admin');
//     Route::get('/add/colors', 'AddColor')->name('add.admin');
//     Route::post('/store/colors', 'StoreColor')->name('store.admin');
//     Route::get('/edit/colors/{id}', 'EditColor')->name('edit.admin');
//     Route::post('/update/colors/{id}', 'UpdateColor')->name('update.admin');
//     Route::get('/delete/colors/{id}', 'DeleteColors')->name('delete.admin');
// });




// Route::resource('/wallettransactions', TransactionController::class)->middleware('auth');
Route::resource('/wallettransactions', TransactionController::class)->names(['update' => 'wallettransactions.update']);

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('/wallettransactions', TransactionController::class)
        ->names([
            'index' => 'wallettransactions.index',
            'create' => 'wallettransactions.create',
            'store' => 'wallettransactions.store',
            'show' => 'wallettransactions.show',
            'edit' => 'wallettransactions.edit',
            'update' => 'wallettransactions.update',
            'destroy' => 'wallettransactions.destroy',
        ]);
    Route::post('/wallettransactions/bulk-delete', [TransactionController::class, 'bulkDelete'])
        ->name('wallettransactions.bulkDelete');
    Route::post('/wallettransactions/{wallettransaction}/mark-deleted', [TransactionController::class, 'markDeleted'])
        ->name('wallettransactions.markDeleted');
});

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
