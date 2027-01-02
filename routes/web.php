<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: web.php
Version: v2.0.0
Last Updated: 2025-01-17

✅ Major Refactor:
- Controller-based route grouping
- Reduced controller repetition
- Better organization with nested groups
- Maintained all functionality

🛠 AI Workflow Rules:
DO:
- Use controller() groups for same controller
- Keep logical route grouping
- Place specific routes before dynamic routes
- Use auth middleware for protected routes

DON'T:
- Break existing route names
- Remove middleware protection
- Change route parameters

📊 Version History:
- v2.0.0 (2025-01-17): Complete refactor with controller grouping
- v1.3.1: Fixed duplicate export route
- v1.3.0: Added template management routes
========================================
*/

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SupportMessageController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TaskListController;
use App\Http\Controllers\Wallet\AnalyticsController;
use App\Http\Controllers\Wallet\AccountController;
use App\Http\Controllers\Wallet\BudgetController;
use App\Http\Controllers\Wallet\CategoryRuleController;
use App\Http\Controllers\Wallet\GoalController;
use App\Http\Controllers\Wallet\RecordImportController;
use App\Http\Controllers\Wallet\CategoryController;
use App\Http\Controllers\Wallet\ColorController;
use App\Http\Controllers\Wallet\DeletedRecordController;
use App\Http\Controllers\Wallet\RecordsController;
use App\Http\Controllers\Wallet\RecurringController;
use App\Http\Controllers\Wallet\SplitController;
use App\Http\Controllers\Wallet\SplitFriendController;
use App\Http\Controllers\Wallet\SplitGuestController;
use App\Http\Controllers\Wallet\SubCatController;
use App\Http\Controllers\Wallet\TagController;
use App\Http\Controllers\Wallet\TemplatesController;
use App\Http\Controllers\Wallet\TransactionController;
use App\Http\Controllers\Wallet\TransactionHistoryController;
use App\Http\Controllers\WalletsController;
use App\Services\BudgetAlerts;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================
// PUBLIC ROUTES
// ============================================
Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// An event of Split, for friends who have the link.
Route::get('/s/{token}', [SplitGuestController::class, 'show'])->middleware('throttle:60,1')->name('split.guest');
Route::post('/s/{token}', [SplitGuestController::class, 'store'])->middleware('throttle:10,1')->name('split.guest.store');
Route::get('/s/{token}/picture/{id}', [SplitGuestController::class, 'picture'])->whereNumber('id')->middleware('throttle:240,1')->name('split.guest.picture');
Route::get('/s/{token}/receipt/{kind}/{id}', [SplitGuestController::class, 'receipt'])->whereIn('kind', ['expense', 'suggestion'])->whereNumber('id')->middleware('throttle:120,1')->name('split.guest.receipt');

// ============================================
// AUTHENTICATED ROUTES
// ============================================
Route::middleware(['auth', 'verified'])->group(function () {

    // ========================================
    // DASHBOARD
    // ========================================
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/wallets', [WalletsController::class, 'Wallets'])->name('wallets');
    Route::get('/about', fn () => Inertia::render('about', ['laravel' => app()->version()]))->name('about');

    // ========================================
    // WALLET - CATEGORY MANAGEMENT
    // ========================================
    Route::controller(CategoryController::class)->group(function () {
        Route::resource('walletcat', CategoryController::class)->only(['index', 'store', 'update', 'destroy']);
    });

    Route::controller(SubCatController::class)->group(function () {
        Route::resource('walletsubcat', SubCatController::class)->only(['index', 'store', 'update', 'destroy']);
    });

    Route::controller(TagController::class)->group(function () {
        Route::resource('wallettags', TagController::class)->only(['index', 'store', 'update', 'destroy']);
    });

    // ========================================
    // COLOR MANAGEMENT
    // ========================================
    Route::controller(ColorController::class)
        ->prefix('colors')
        ->name('colors.')
        ->group(function () {
            Route::get('/all', 'ColorIndex')->name('index');
            Route::post('/store', 'ColorStore')->name('store');
            Route::post('/{id}/update', 'ColorUpdate')->name('update');
            Route::delete('/{id}', 'destroy')->name('destroy');
        });

    // ========================================
    // ACCOUNT MANAGEMENT
    // ========================================
    Route::controller(AccountController::class)
    ->prefix('account')
    ->name('account.')
    ->middleware(['auth', 'verified'])
    ->group(function () {
        Route::get('/index', 'Index')->name('index');
        Route::post('/store', 'Store')->name('store');
        Route::get('/activity/{slug}', 'Show')->name('activity');
        Route::put('/update/{slug}', 'Update')->name('update');
        Route::delete('/destroy/{slug}', 'Destroy')->name('destroy');
    });

    // ========================================
    // TRANSACTIONS (OLD SYSTEM)
    // ========================================
    Route::controller(TransactionController::class)
        ->prefix('transactions')
        ->name('transactions.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::put('/{transaction}', 'update')->name('update');
            Route::delete('/{transaction}', 'destroy')->name('destroy');
        });

    // Transaction History
    Route::controller(TransactionHistoryController::class)
        ->prefix('transactions/history')
        ->name('transactions.history.')
        ->group(function () {
            Route::post('/', 'store')->name('store');
            Route::put('/{history}', 'update')->name('update');
            Route::delete('/{history}', 'destroy')->name('destroy');
        });

    // ========================================
    // IMPORT AND CATEGORY RULES (before /wallet/records/{record})
    // ========================================
    Route::controller(RecordImportController::class)
        ->prefix('wallet/records/import')
        ->name('import.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::post('/columns', 'columns')->name('columns');
            Route::post('/check', 'check')->name('check');
            Route::delete('/{import}', 'destroy')->name('destroy');
        });
    Route::resource('wallet/rules', CategoryRuleController::class)->only(['index', 'store', 'update', 'destroy'])->names('rules');

    // ========================================
    // DELETED RECORDS AND RECURRING (before /wallet/records/{record})
    // ========================================
    Route::controller(DeletedRecordController::class)->prefix('wallet/records/deleted')->name('deleted.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/restore', 'restoreMany')->name('restore-many');
        Route::post('/{id}/restore', 'restore')->name('restore');
        Route::delete('/{id}', 'destroy')->name('destroy');
        Route::delete('/', 'empty')->name('empty');
    });
    Route::controller(RecurringController::class)->prefix('wallet/recurring')->name('recurring.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store');
        Route::put('/{recurring}', 'update')->name('update');
        Route::put('/{recurring}/status', 'status')->name('status');
        Route::post('/{recurring}/add', 'add')->name('add');
        Route::post('/{recurring}/skip', 'skip')->name('skip');
        Route::delete('/{recurring}', 'destroy')->name('destroy');
    });

    // ========================================
    // RECORDS (NEW TRANSACTION SYSTEM)
    // ========================================
    Route::controller(RecordsController::class)
    ->prefix('wallet')
    ->name('record.')
    ->group(function () {
        // Export route (BEFORE dynamic routes)
        Route::get('/records/export/{format}', 'export')
            ->name('export')
            ->middleware('throttle:20,1');

        // ✅ NEW: Track download
        Route::post('/records/export/{id}/download', 'trackDownload')
            ->name('export.download');

        // ✅ NEW: Re-export with same filters
        Route::post('/records/export/{id}/re-export', 'reExport')
            ->name('export.reexport');

        // Bulk Actions
        Route::post('/records/bulk-delete', 'bulkDelete')->name('bulk-delete');
        Route::post('/records/bulk-status', 'bulkUpdateStatus')->name('bulk-status');
        Route::post('/records/bulk-category', 'bulkUpdateCategory')->name('bulk-category');

        // Standard CRUD
        Route::get('/records', 'index')->name('index');
        Route::post('/records', 'store')->name('store');
        Route::get('/records/{record}', 'show')->name('show');
        Route::get('/records/{record}/receipt', 'receipt')->name('receipt');
        Route::put('/records/{record}', 'update')->name('update');
        Route::delete('/records/{record}', 'destroy')->name('destroy');
    });

    // Analytics
    Route::get('/wallet/analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
    Route::get('/wallet/analytics/records', [AnalyticsController::class, 'records'])->name('analytics.records');

    // ========================================
    // TEMPLATE MANAGEMENT
    // ========================================
    // Line ~130
    Route::controller(TemplatesController::class)
        ->prefix('wallets/templates')
        ->name('template.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::put('/{template}', 'update')->name('update');
            Route::delete('/{template}', 'destroy')->name('destroy');
            Route::post('/{template}/favorite', 'toggleFavorite')->name('favorite');
        });

    // ========================================
    // BUDGET MANAGEMENT
    // ========================================
    Route::controller(BudgetController::class)
        ->prefix('wallet/budgets')
        ->name('budget.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('/create', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::get('/{budget}/edit', 'edit')->name('edit');
            Route::get('/{budget}', 'show')->name('show');
            Route::put('/{budget}', 'update')->name('update');
            Route::post('/{budget}/close', 'close')->name('close');
            Route::post('/{budget}/reactivate', 'reactivate')->name('reactivate');
            Route::post('/{budget}/reopen', 'reopen')->name('reopen');
            Route::delete('/{budget}', 'destroy')->name('destroy');
        });

    // ========================================
    // SAVING GOALS
    // ========================================
    Route::controller(GoalController::class)
        ->prefix('wallet/goals')
        ->name('goal.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::post('/split', 'storeSplit')->name('split.store');
            Route::delete('/split/{split}', 'destroySplit')->name('split.destroy');
            Route::get('/{goal}', 'show')->name('show');
            Route::put('/{goal}', 'update')->name('update');
            Route::put('/{goal}/status', 'status')->name('status');
            Route::delete('/{goal}', 'destroy')->name('destroy');
            Route::post('/{goal}/entries', 'storeEntry')->name('entries.store');
            Route::delete('/{goal}/entries/{entry}', 'destroyEntry')->name('entries.destroy');
        });

    // ========================================
    // COSTS SHARED WITH FRIENDS
    // ========================================
    Route::controller(SplitFriendController::class)
        ->prefix('wallet/split/friends')
        ->name('split.friends.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::post('/photos', 'storePhotos')->name('photos.store');
            Route::get('/{friend}', 'show')->name('show');
            Route::put('/{friend}', 'update')->name('update');
            Route::delete('/{friend}', 'destroy')->name('destroy');
            Route::get('/{friend}/photo', 'photo')->name('photo');
            Route::post('/{friend}/photo', 'storePhoto')->name('photo.store');
            Route::delete('/{friend}/photo', 'destroyPhoto')->name('photo.destroy');
        });

    Route::controller(SplitController::class)
        ->prefix('wallet/split')
        ->name('split.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::get('/{event}', 'show')->name('show');
            Route::put('/{event}', 'update')->name('update');
            Route::delete('/{event}', 'destroy')->name('destroy');
            Route::post('/{event}/expenses', 'storeExpense')->name('expenses.store');
            Route::put('/{event}/expenses/{expense}', 'updateExpense')->name('expenses.update');
            Route::delete('/{event}/expenses/{expense}', 'destroyExpense')->name('expenses.destroy');
            Route::get('/{event}/expenses/{expense}/receipt', 'expenseReceipt')->name('expenses.receipt');
            Route::get('/{event}/suggestions/{suggestion}/receipt', 'suggestionReceipt')->name('suggestions.receipt');
            Route::put('/{event}/guests', 'updateGuests')->name('guests');
            Route::post('/{event}/suggestions/{suggestion}/approve', 'approveSuggestion')->name('suggestions.approve');
            Route::delete('/{event}/suggestions/{suggestion}', 'destroySuggestion')->name('suggestions.destroy');
            Route::post('/{event}/payments', 'storePayment')->name('payments.store');
            Route::delete('/{event}/payments/{payment}', 'destroyPayment')->name('payments.destroy');
            Route::post('/{event}/loans', 'storeLoans')->name('loans');
            Route::post('/{event}/record', 'storeRecord')->name('record');
        });

    // ========================================
    // TASK MANAGEMENT
    // ========================================
    Route::controller(TaskListController::class)
        ->prefix('tasklists')
        ->name('tasklists.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::put('/{tasklist}', 'update')->name('update');
            Route::delete('/{tasklist}', 'destroy')->name('destroy');
            Route::post('/{tasklist}/toggle-star', 'toggleStar')->name('toggle-star');
        });

    Route::controller(TaskController::class)
        ->prefix('tasks')
        ->name('tasks.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::put('/{task}', 'update')->name('update');
            Route::patch('/{task}', 'mark')->name('mark');
            Route::delete('/{task}', 'destroy')->name('destroy');
        });

    // ========================================
    // HELP MESSAGES AND NOTICES
    // ========================================
    Route::controller(SupportMessageController::class)->prefix('messages')->name('messages.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store')->middleware('throttle:5,1');
        Route::delete('/{message}', 'destroy')->name('destroy');
    });
    Route::post('/notices/read', function (Request $request, BudgetAlerts $alerts) {
        $alerts->markRead($request->user());

        return back();
    })->name('notices.read');

}); // End of auth middleware

require __DIR__ . '/auth.php';
require __DIR__ . '/settings.php';
