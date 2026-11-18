<?php

use App\Http\Controllers\Api\V1\Admin\AdminController;
use App\Http\Controllers\Api\V1\Admin\KategoriAdminController;
use App\Http\Controllers\Api\V1\Admin\SengketaAdminController;
use App\Http\Controllers\Api\V1\Admin\TindakanAdminController;
use App\Http\Controllers\Api\V1\Admin\VerifikasiAdminController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\GoogleAuthController;
use App\Http\Controllers\Api\V1\Catalog\CatalogController;
use App\Http\Controllers\Api\V1\Provider\PengajuanVerifikasiController;
use App\Http\Controllers\Api\V1\Chat\ChatController;
use App\Http\Controllers\Api\V1\Chat\MulaiPercakapanController;
use App\Http\Controllers\Api\V1\Chat\PesanController;
use App\Http\Controllers\Api\V1\Chat\PenawaranController;
use App\Http\Controllers\Api\V1\Dispute\DisputeController;
use App\Http\Controllers\Api\V1\Dispute\SengketaTulisController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\Katalog\KatalogPublikController;
use App\Http\Controllers\Api\V1\Katalog\ProfilPenyediaController;
use App\Http\Controllers\Api\V1\Order\OrderController;
use App\Http\Controllers\Api\V1\Order\OrderTulisController;
use App\Http\Controllers\Api\V1\Order\PembayaranController;
use App\Http\Controllers\Api\V1\Order\UlasanController;
use App\Http\Controllers\Api\V1\Provider\BukaJasaController;
use App\Http\Controllers\Api\V1\Provider\LayananPenyediaController;
use App\Http\Controllers\Api\V1\Provider\PortofolioPenyediaController;
use App\Http\Controllers\Api\V1\Provider\ProviderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', HealthController::class);

    // ---- publik ----
    Route::get('/categories', [CatalogController::class, 'categories']);
    Route::get('/services', [CatalogController::class, 'services']);
    Route::get('/services/{slug}', [CatalogController::class, 'service']);

    // Katalog publik: pohon kategori dan daftar editor. Tanpa auth — halaman
    // profil yang menuntut login membuat portofolio tidak berguna.
    Route::get('/categories/{slug}', [KatalogPublikController::class, 'kategori']);
    Route::get('/providers', [KatalogPublikController::class, 'editor']);
    Route::get('/providers/{username}', [ProfilPenyediaController::class, 'tampil']);
    Route::get('/providers/{username}/portfolio', [ProfilPenyediaController::class, 'portofolio']);

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
        Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');

        Route::middleware('auth')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
        });

        // Alur Google: pengalihan penuh, bukan panggilan XHR — SPA tidak pernah
        // memegang token. Callback dikecualikan dari CSRF di bootstrap/app.php.
        Route::get('/google/redirect', [GoogleAuthController::class, 'redirect']);
        Route::get('/google/callback', [GoogleAuthController::class, 'callback']);
    });

    // ---- perlu masuk ----
    Route::middleware('auth')->group(function () {
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{code}', [OrderController::class, 'show']);
        Route::post('/orders/{code}/payments', [PembayaranController::class, 'unggah']);
        Route::post('/orders/{code}/confirm', [PembayaranController::class, 'konfirmasi']);
        Route::post('/orders/{code}/reject-payment', [PembayaranController::class, 'tolak']);
        Route::get('/orders/{code}/payments/{id}/proof', [PembayaranController::class, 'bukti']);
        Route::post('/orders/{code}/deliveries', [OrderTulisController::class, 'kirimHasil']);
        Route::post('/orders/{code}/approve', [OrderTulisController::class, 'setujui']);
        Route::post('/orders/{code}/request-revision', [OrderTulisController::class, 'mintaRevisi']);
        Route::post('/orders/{code}/cancel', [OrderTulisController::class, 'batalkan']);
        Route::post('/orders/{code}/review', [UlasanController::class, 'simpan']);
        Route::post('/reviews/{id}/reply', [UlasanController::class, 'balas']);

        Route::get('/conversations', [ChatController::class, 'conversations']);
        Route::get('/conversations/{code}', [ChatController::class, 'conversation']);
        Route::post('/conversations', [MulaiPercakapanController::class, 'simpan']);
        Route::post('/conversations/{code}/messages', [PesanController::class, 'kirim'])
            ->middleware('throttle:30,1');
        Route::post('/conversations/{code}/read', [PesanController::class, 'tandaiDibaca']);
        Route::post('/conversations/{code}/offers', [PenawaranController::class, 'kirim']);
        Route::post('/offers/{code}/accept', [PenawaranController::class, 'terima']);
        Route::post('/offers/{code}/reject', [PenawaranController::class, 'tolak']);
        Route::get('/offers', [ChatController::class, 'offers']);

        Route::get('/disputes', [DisputeController::class, 'index']);

        // Sengketa. Membuka membekukan order; percakapan tetap terbuka.
        Route::post('/orders/{code}/disputes', [SengketaTulisController::class, 'buka']);
        Route::get('/disputes/{code}', [DisputeController::class, 'satu']);
        Route::post('/disputes/{code}/reply', [SengketaTulisController::class, 'balas']);
        Route::get('/provider/summary', [ProviderController::class, 'summary']);

        // Mengubah user biasa menjadi editor. Profil tidak dibuat saat daftar:
        // sebagian besar pengguna adalah customer, dan profil kosong mengotori
        // katalog.
Route::post('/provider/profile', [BukaJasaController::class, 'simpan']);

        // Pengajuan verifikasi dari sisi editor. Verifikasi syarat menerima
        // order, bukan syarat memasang karya.
        Route::post('/provider/verification', [PengajuanVerifikasiController::class, 'ajukan']);

        // Portofolio milik sendiri. provider_id selalu dari sesi.
        Route::get('/provider/portfolio', [PortofolioPenyediaController::class, 'daftar']);
        Route::post('/provider/portfolio', [PortofolioPenyediaController::class, 'simpan']);
        Route::put('/provider/portfolio/{karya}', [PortofolioPenyediaController::class, 'ubah']);
        Route::delete('/provider/portfolio/{karya}', [PortofolioPenyediaController::class, 'hapus']);
        Route::post('/provider/portfolio/{karya}/cover', [PortofolioPenyediaController::class, 'unggahSampul']);
        Route::post('/provider/cover', [PortofolioPenyediaController::class, 'unggahSampulProfil']);

        // Layanan milik sendiri. Hapus = sembunyikan, bukan hapus baris.
        Route::get('/provider/services', [LayananPenyediaController::class, 'daftar']);
        Route::post('/provider/services', [LayananPenyediaController::class, 'simpan']);
        Route::put('/provider/services/{layanan}', [LayananPenyediaController::class, 'ubah']);
        Route::delete('/provider/services/{layanan}', [LayananPenyediaController::class, 'hapus']);

        // ---- admin ----
        Route::prefix('admin')->group(function () {
            Route::get('/summary', [AdminController::class, 'summary']);
            Route::get('/verifications', [AdminController::class, 'verifications']);
            Route::get('/disputes', [AdminController::class, 'disputes']);
            Route::post('/disputes/{code}/decide', [SengketaAdminController::class, 'putuskan']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::post('/users/{id}/suspend', [TindakanAdminController::class, 'tangguhkan']);
            Route::post('/users/{id}/reinstate', [TindakanAdminController::class, 'pulihkan']);

            // Eskalasi pembayaran yang lewat 3×24 jam tanpa konfirmasi.
            Route::post('/escalations/{id}/resolve', [TindakanAdminController::class, 'tutupEskalasi']);

            // Pengaturan platform dan jejak audit.
            Route::get('/settings', [TindakanAdminController::class, 'daftarPengaturan']);
            Route::put('/settings/{key}', [TindakanAdminController::class, 'ubahPengaturan']);
            Route::get('/audit', [TindakanAdminController::class, 'audit']);

            // Pohon kategori: dua tingkat, tanpa hapus baris.
            Route::get('/categories', [KategoriAdminController::class, 'daftar']);
            Route::post('/categories', [KategoriAdminController::class, 'simpan']);
            Route::put('/categories/{kategori}', [KategoriAdminController::class, 'ubah']);
            Route::delete('/categories/{kategori}', [KategoriAdminController::class, 'hapus']);

            // Keputusan verifikasi. Setiap keputusan menulis baris audit.
            Route::post('/verifications/{id}/approve', [VerifikasiAdminController::class, 'setujui']);
            Route::post('/verifications/{id}/reject', [VerifikasiAdminController::class, 'tolak']);
            Route::get('/verifications/{id}/history', [VerifikasiAdminController::class, 'riwayat']);
        });
    });
});
