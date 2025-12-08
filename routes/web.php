<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: web.php
Version: v1.2.0
Last Updated: 2025-01-17

✅ Completed Features:
- Dashboard route (single definition)
- Wallet Dashboard route
- Account management routes
- Records CRUD with export
- Budget management routes
- Task management routes
- Category/Subcategory/Tag routes

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Keep export route with {format} parameter
- Place specific routes before dynamic routes
- Group related routes with prefix/name
- Use auth middleware for protected routes

DON'T:
- Create duplicate route definitions
- Remove route grouping
- Forget middleware on protected routes

📊 Version Bump Rules:
- Patch (x.x.1): Bug fixes, route corrections
- Minor (x.1.0): New route groups, features
- Major (2.0.0): Breaking changes

📜 Updates Log:
- v1.2.0 (2025-01-17): Fixed duplicate dashboard route definition
- v1.1.0 (2025-01-17): Fixed dashboard route, corrected export routes
- v1.0.0 (Initial): Complete route structure
========================================
*/

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TaskListController;
use App\Http\Controllers\Wallet\AccountController;
use App\Http\Controllers\Wallet\BudgetController;
use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\ColorController;
use App\Http\Controllers\Wallet\RecordsController;
use App\Http\Controllers\Wallet\RecordTemplateController;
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

    // ========================================
    // DASHBOARD
    // ========================================
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');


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

    // ========================================
    // ACCOUNT MANAGEMENT
    // ========================================
    Route::prefix('account')->name('account.')->group(function () {
        Route::get('/index', [AccountController::class, 'Index'])->name('index');
        Route::post('/store', [AccountController::class, 'Store'])->name('store');
        Route::get('/activity/{slug}', [AccountController::class, 'Show'])->name('activity');
        Route::put('/update/{slug}', [AccountController::class, 'Update'])->name('update');
        Route::delete('/destroy/{slug}', [AccountController::class, 'Destroy'])->name('destroy');
    });

    // ========================================
    // RECORDS (TRANSACTIONS)
    // ========================================
    Route::prefix('wallet')->name('record.')->group(function () {

        // Export routes (BEFORE dynamic routes)
        Route::get('/records/export/{format}', [RecordsController::class, 'export'])
            ->name('export')
            ->where('format', 'csv|excel|pdf');

        // ✅ NEW: Bulk Actions
        Route::post('/records/bulk-delete', [RecordsController::class, 'bulkDelete'])->name('bulk-delete');
        Route::post('/records/bulk-status', [RecordsController::class, 'bulkUpdateStatus'])->name('bulk-status');
        Route::post('/records/bulk-category', [RecordsController::class, 'bulkUpdateCategory'])->name('bulk-category');
        Route::get('/records/export', [RecordsController::class, 'export'])->name('export');

        // Standard CRUD
        Route::get('/records', [RecordsController::class, 'index'])->name('index');
        Route::post('/records', [RecordsController::class, 'store'])->name('store');
        Route::get('/records/{record}', [RecordsController::class, 'show'])->name('show');
        Route::put('/records/{record}', [RecordsController::class, 'update'])->name('update');
        Route::delete('/records/{record}', [RecordsController::class, 'destroy'])->name('destroy');

    });

    // ========================================
    // ✅ NEW: RECORD TEMPLATES
    // ========================================
    Route::prefix('wallet/templates')->name('template.')->group(function () {
        Route::get('/', [RecordTemplateController::class, 'index'])->name('index');
        Route::post('/', [RecordTemplateController::class, 'store'])->name('store');
        Route::put('/{template}', [RecordTemplateController::class, 'update'])->name('update');
        Route::delete('/{template}', [RecordTemplateController::class, 'destroy'])->name('destroy');
        Route::post('/{template}/favorite', [RecordTemplateController::class, 'toggleFavorite'])->name('favorite');
        Route::post('/reorder', [RecordTemplateController::class, 'reorder'])->name('reorder');
    });


    // ========================================
    // BUDGET MANAGEMENT
    // ========================================
    Route::prefix('wallet/budgets')->name('budget.')->middleware(['auth'])->group(function () {
        Route::get('/', [BudgetController::class, 'index'])->name('index');
        Route::get('/create', [BudgetController::class, 'create'])->name('create');
        Route::post('/', [BudgetController::class, 'store'])->name('store');
        Route::get('/{budget}/edit', [BudgetController::class, 'edit'])->name('edit');
        Route::get('/{budget}', [BudgetController::class, 'show'])->name('show');
        Route::put('/{budget}', [BudgetController::class, 'update'])->name('update');
        Route::post('/{budget}/close', [BudgetController::class, 'close'])->name('close');
        Route::post('/{budget}/reactivate', [BudgetController::class, 'reactivate'])->name('reactivate');
        Route::delete('/{budget}', [BudgetController::class, 'destroy'])->name('destroy');
        Route::post('/{budget}/reopen', [BudgetController::class, 'reopen'])->name('reopen');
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

require __DIR__ . '/auth.php';
require __DIR__ . '/settings.php';
