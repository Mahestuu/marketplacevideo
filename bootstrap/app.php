<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // SPA satu domain: sesi cookie Sanctum, bukan token Bearer.
        $middleware->statefulApi();

        // Frontend Vite memanggil dari origin berbeda saat pengembangan.
        $middleware->validateCsrfTokens(except: [
            'api/v1/auth/google/callback',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Galat API selalu berbentuk { message, errors? } — frontend tidak menebak.
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson()
        );
    })->create();
