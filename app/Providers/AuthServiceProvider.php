<?php
// app/Providers/AuthServiceProvider.php
// VERSION: 2.0 - ADDED: RecordTemplatePolicy

namespace App\Providers;

use App\Models\Budget;
use App\Models\Record;
use App\Models\RecordTemplate;
use App\Policies\BudgetPolicy;
use App\Policies\RecordPolicy;
use App\Policies\RecordTemplatePolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Budget::class => BudgetPolicy::class,
        Record::class => RecordPolicy::class,
        RecordTemplate::class => RecordTemplatePolicy::class, // ✅ ADDED
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        //
    }
}
