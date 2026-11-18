<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
 * Tiga pekerjaan harian yang tidak boleh bergantung pada orang menekan tombol.
 * Tanpa penjadwalan, penawaran yang tidak dijawab menggantung selamanya, order
 * yang ditinggalkan membekukan angka kepercayaan editor, dan daftar percakapan
 * tumbuh tanpa batas.
 */
Schedule::command('penawaran:kedaluwarsa')->daily();
Schedule::command('order:selesaikan-terlantar')->daily();
Schedule::command('percakapan:arsipkan')->daily();
Schedule::command('order:eskalasi-pembayaran')->daily();
