<?php

use Illuminate\Foundation\Inspiring;
use App\Services\RecurringService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// For servers with a scheduler. Without one, AddDueRecurring does this when the user opens a page.
Artisan::command('recurring:add', fn (RecurringService $service) => $this->info($service->addDue().' added'))->purpose('Add the recurring transactions that are due');
Schedule::command('recurring:add')->dailyAt('00:10')->withoutOverlapping();
