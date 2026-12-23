<?php

namespace App\Http\Middleware;

use App\Services\RecurringService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/** Adds the user's due recurring transactions when a page opens, so that they also work where no scheduler runs. */
class AddDueRecurring
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethod('GET') && $request->user()) {
            try {
                app(RecurringService::class)->addDue($request->user()->id);
            } catch (Throwable $error) {
                // It is tried again on the next page. This one must still open.
                report($error);
            }
        }

        return $next($request);
    }
}
