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
        'http://localhost',
        'http://localhost:80',
        'http://localhost:5173',
        'http://localhost:8000',
        'http://127.0.0.1',
        'http://127.0.0.1:80',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:8000',
        'http://videomarket.test',
    ]),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
