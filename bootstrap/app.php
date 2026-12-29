<?php

use App\Http\Middleware\AddDueRecurring;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->encryptCookies(except: ['appearance']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddDueRecurring::class,
            // Not AddLinkHeadersForPreloadedAssets: its header grows to 8 KB and the live server answers 500. The pages preload the same files themselves.
        ]);

        $middleware->trustProxies(
            // Only a proxy on the same server or network. Anyone could otherwise send a false address and get around the sign-in limit.
            'PRIVATE_SUBNETS',
            Request::HEADER_X_FORWARDED_FOR |
            Request::HEADER_X_FORWARDED_PORT |
            Request::HEADER_X_FORWARDED_PROTO,
        );
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            // An address that only takes a form, typed in by hand, is no page either.
            $status = $response->getStatusCode() === 405 && $request->isMethod('GET') ? 404 : $response->getStatusCode();
            $shown = in_array($status, [403, 404], true) || (in_array($status, [500, 503], true) && ! config('app.debug'));

            return $shown && ! $request->expectsJson()
                ? Inertia::render('Error', ['status' => $status])->toResponse($request)->setStatusCode($status)
                : $response;
        });
    })->create();
