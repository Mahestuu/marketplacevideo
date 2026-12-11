<?php

use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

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

        $middleware->redirectGuestsTo('/masuk');
        $middleware->redirectUsersTo('/dashboard');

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

        // ModelNotFound membawa nama kelas PHP ke klien. Itu bocoran struktur
        // internal, bukan informasi yang berguna bagi pengguna. Laravel
        // membungkusnya jadi NotFoundHttpException, jadi keduanya ditangani.
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            $sebelum = $e->getPrevious();

            if ($sebelum instanceof ModelNotFoundException || str_contains($e->getMessage(), 'No query results')) {
                return response()->json([
                    'message' => 'Data yang Anda cari tidak ditemukan.',
                ], 404);
            }

            return null;
        });
    })->create();
