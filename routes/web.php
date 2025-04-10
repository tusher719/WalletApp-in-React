<?php

use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\SubCatController;
use App\Http\Controllers\WalletsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $user = auth()->user();
        $wallets = $user->wallets()->with('category')->get();
        $total = $wallets->sum('amount');
        $categories = $user->categories()->with('subcategories')->get();
        $subcategories = $user->subcategories()->with('category')->get();
        $totalCategories = $categories->sum(function ($category) {
            return $category->wallets()->sum('amount');
        });
        $totalSubcategories = $subcategories->sum(function ($subcategory) {
            return $subcategory->wallets()->sum('amount');
        });
        $totalWallets = $wallets->count();
        $totalCategoriesCount = $categories->count();
        $totalSubcategoriesCount = $subcategories->count();
        $totalWalletsCount = $wallets->count();
        return Inertia::render('dashboard', [
            'wallets' => $wallets,
            'total' => $total,
            'categories' => $categories,
            'subcategories' => $subcategories,
            'totalCategories' => $totalCategories,
            'totalSubcategories' => $totalSubcategories,
            'totalWallets' => $totalWallets,
            'totalCategoriesCount' => $totalCategoriesCount,
            'totalSubcategoriesCount' => $totalSubcategoriesCount,
            'totalWalletsCount' => $totalWalletsCount,
        ]);
    })->name('dashboard');
});

Route::resource('walletcat', CategoryController::class)->middleware('auth');
Route::resource('walletsubcat', SubCatController::class)->middleware('auth');

Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
