<?php
// app/Providers/AppServiceProvider.php
// VERSION: 2.0 - FIXED: Removed policy registration (moved to AuthServiceProvider)

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\BudgetRepository;
use App\Repositories\RecordRepository;
use App\Services\BudgetService;
use App\Services\BudgetBreakdownService;
use App\Services\RecordExportService;
use App\Services\RecordService;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register Budget Services
        $this->app->singleton(BudgetRepository::class);
        $this->app->singleton(BudgetService::class);
        $this->app->singleton(BudgetBreakdownService::class);

        // Register Record Services
        $this->app->singleton(RecordRepository::class);
        $this->app->singleton(RecordService::class);
        $this->app->singleton(RecordExportService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
