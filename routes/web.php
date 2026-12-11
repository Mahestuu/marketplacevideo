<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

/*
 * SPA React dilayani Laravel. Rute yang memerlukan autentikasi dijaga dengan
 * middleware 'auth' di tingkat server, sehingga ketika pengguna sudah logout
 * dan mencoba mengakses URL seperti /dashboard secara langsung, mereka
 * langsung dialihkan ke /masuk oleh HTTP middleware tanpa kebocoran sesi.
 */

$halaman = function () {
    $berkas = public_path('app/index.html');

    if (! file_exists($berkas)) {
        return response()->view('app', [], 503);
    }

    return response(file_get_contents($berkas), 200, [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
        'Pragma' => 'no-cache',
    ]);
};

// Rute logout berbasis web: mengakhiri sesi web dan mengalihkan ke halaman masuk.
Route::match(['get', 'post'], '/logout', function (Request $request) {
    Auth::guard('web')->logout();

    if ($request->hasSession()) {
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    return redirect('/masuk');
})->name('logout');

// Rute publik tamu
Route::get('/', $halaman);
Route::get('/masuk', $halaman)->name('login');
Route::get('/daftar', $halaman)->name('register');

// Rute yang wajib login (dijaga oleh middleware auth)
Route::middleware('auth')->group(function () use ($halaman) {
    Route::get('/dashboard', $halaman);
    Route::get('/dashboard/{any}', $halaman)->where('any', '.*');

    Route::get('/penyedia', $halaman);
    Route::get('/penyedia/{any}', $halaman)->where('any', '.*');

    Route::get('/admin', $halaman);
    Route::get('/admin/{any}', $halaman)->where('any', '.*');

    Route::get('/pesan', $halaman);
    Route::get('/pesan/{any}', $halaman)->where('any', '.*');

    Route::get('/order/{any}', $halaman)->where('any', '.*');
});

// Rute publik lainnya (katalog, profil, ketentuan, dll.)
Route::get('/{rute}', $halaman)
    ->where('rute', '^(?!api|app|sanctum|storage|build).*$');
