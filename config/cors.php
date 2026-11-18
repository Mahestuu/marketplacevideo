<?php

/*
 * SPA memakai cookie sesi (Sanctum stateful), jadi kredensial harus diizinkan
 * dan asal tidak boleh '*'. Browser menolak kombinasi `Allow-Origin: *` dengan
 * `credentials: 'include'` — permintaan gagal tanpa pesan yang jelas.
 */

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_filter([
        env('FRONTEND_URL', 'http://localhost:5173'),
        'http://127.0.0.1:5173',
        'http://localhost:8000',
        // SPA disajikan dari origin yang sama dengan API, tapi browser tetap
        // mengirim Origin untuk permintaan fetch. Tanpa entri ini header
        // Access-Control-Allow-Origin tidak dikirim dan seluruh API gagal
        // saat situs dibuka lewat 127.0.0.1 alih-alih localhost.
        'http://127.0.0.1:8000',
    ]),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
