<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Isi database untuk situs yang sudah dipakai orang sungguhan.
 *
 * Yang ditanam HANYA yang bukan data orang: akun staf, pohon kategori, dan
 * pengaturan sistem. Tidak ada editor contoh, layanan contoh, order contoh,
 * atau ulasan palsu — semuanya harus datang dari pendaftaran dan transaksi
 * nyata.
 *
 * Untuk data demo (katalog berisi, order contoh, sengketa), jalankan
 * `php artisan db:seed --class=DemoSeeder` di lingkungan lokal saja.
 *
 * Idempoten: memakai updateOrCreate pada kunci alami (email, slug, key).
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->akunStaf();
        $this->kategori();
        $this->pengaturan();
    }

    /**
     * Staf tidak dibuat dengan sandi tertanam. Sandi diisi operator lewat
     * `php artisan staf:sandi` atau langsung di database, supaya repo tidak
     * pernah memuat sandi akun yang punya kuasa penuh.
     */
    private function akunStaf(): void
    {
        $daftar = [
            ['Sari Pemilik', 'sari@marketplaceshortvideo.id', User::ROLE_SUPER_ADMIN],
            ['Dimas Admin', 'dimas@marketplaceshortvideo.id', User::ROLE_ADMIN],
        ];

        foreach ($daftar as [$nama, $email, $peran]) {
            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $nama,
                    'role' => $peran,
                    'account_type' => User::TIPE_CUSTOMER,
                    'status' => User::STATUS_AKTIF,
                    'email_verified_at' => now(),
                ],
            );
        }
    }

    /** Pohon kategori: dua tingkat, tanpa data orang. */
    private function kategori(): void
    {
        $induk = [
            ['Iklan & Promosi', 'iklan-promosi', 'Megaphone', 1],
            ['Animasi', 'animasi', 'Sparkles', 2],
            ['Konten Sosial', 'konten-sosial', 'Smartphone', 3],
            ['Editing', 'editing', 'Scissors', 4],
            ['Undangan', 'undangan', 'Mail', 5],
        ];

        $idInduk = [];
        foreach ($induk as [$nama, $slug, $ikon, $urut]) {
            $c = Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $nama, 'icon' => $ikon, 'sort' => $urut, 'parent_id' => null, 'is_active' => true],
            );
            $idInduk[$slug] = $c->id;
        }

        $anak = [
            ['iklan-promosi', 'Iklan TikTok', 'iklan-tiktok', 1],
            ['iklan-promosi', 'Video Produk', 'video-produk', 2],
            ['iklan-promosi', 'Testimoni', 'testimoni', 3],
            ['animasi', 'Animasi Logo', 'animasi-logo', 1],
            ['animasi', 'Animasi 2D', 'animasi-2d', 2],
            ['konten-sosial', 'UGC', 'ugc', 1],
            ['konten-sosial', 'Reels & Shorts', 'reels-shorts', 2],
            ['editing', 'Potong Podcast', 'potong-podcast', 1],
            ['editing', 'Subtitle & Caption', 'subtitle-caption', 2],
            ['undangan', 'Undangan Pernikahan', 'undangan-pernikahan', 1],
        ];

        foreach ($anak as [$slugInduk, $nama, $slug, $urut]) {
            Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $nama, 'sort' => $urut, 'parent_id' => $idInduk[$slugInduk], 'is_active' => true],
            );
        }
    }

    /** Aturan platform: angka yang dibaca mesin, bukan hiasan. */
    private function pengaturan(): void
    {
        $daftar = [
            ['penawaran_berlaku_hari', '7', 'int', 'Penawaran kedaluwarsa (hari)'],
            ['revisi_bawaan', '2', 'int', 'Revisi bawaan bila layanan tidak menyebut'],
            ['tinjauan_terlantar_hari', '7', 'int', 'Order selesai otomatis tanpa tinjauan (hari)'],
            ['eskalasi_pembayaran_jam', '72', 'int', 'Batas admin menengahi bukti bayar (jam)'],
            ['sengketa_setelah_selesai_hari', '3', 'int', 'Jendela membuka sengketa setelah selesai (hari)'],
            ['kontak_dukungan', 'halo@marketplaceshortvideo.id', 'string', 'Surel dukungan yang tampil di situs'],
        ];

        foreach ($daftar as [$key, $nilai, $tipe, $label]) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $nilai, 'type' => $tipe, 'label' => $label],
            );
        }
    }
}
