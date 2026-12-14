<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

/**
 * Mengisi atau mengganti sandi akun staf.
 *
 * Sandi tidak pernah ditanam di seeder atau repo. Perintah ini membuat sandi
 * acak kuat, menyimpannya sebagai hash, lalu menampilkannya SEKALI di terminal.
 *
 *   php artisan staf:sandi                      # semua akun staf
 *   php artisan staf:sandi sari@example.com     # satu akun
 */
class StafSandiCommand extends Command
{
    protected $signature = 'staf:sandi {email? : Surel akun staf} {--sandi= : Pakai sandi tertentu, bukan acak}';

    protected $description = 'Mengisi sandi akun staf dengan sandi acak kuat (ditampilkan sekali)';

    public function handle(): int
    {
        $email = $this->argument('email');

        $akun = $email
            ? User::where('email', $email)->get()
            : User::whereIn('role', [User::ROLE_ADMIN, User::ROLE_SUPER_ADMIN])->get();

        if ($akun->isEmpty()) {
            $this->error('Tidak ada akun staf yang cocok.');

            return self::FAILURE;
        }

        $tabel = [];

        foreach ($akun as $u) {
            $sandi = $this->option('sandi') ?: $this->buatSandi();

            $u->forceFill(['password' => Hash::make($sandi)])->save();

            $tabel[] = [$u->email, $u->role, $sandi];
        }

        $this->newLine();
        $this->warn('Sandi ini hanya tampil sekarang. Simpan sebelum menutup terminal.');
        $this->table(['Surel', 'Peran', 'Sandi'], $tabel);
        $this->newLine();

        return self::SUCCESS;
    }

    /** 20 karakter tanpa O/0 dan I/l/1 supaya tidak salah baca. */
    private function buatSandi(): string
    {
        $huruf = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $simbol = '!@#%^*-_=+';

        $sandi = '';
        for ($i = 0; $i < 15; $i++) {
            $sandi .= $huruf[random_int(0, strlen($huruf) - 1)];
        }
        for ($i = 0; $i < 3; $i++) {
            $sandi .= $simbol[random_int(0, strlen($simbol) - 1)];
        }
        for ($i = 0; $i < 2; $i++) {
            $sandi .= (string) random_int(0, 9);
        }

        return str_shuffle($sandi);
    }
}
