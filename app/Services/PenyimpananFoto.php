<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Sampul editor dan sampul karya. Satu tempat untuk tiga aturan yang sama:
 * potong 16:9, nama berkas di-hash, berkas lama dibuang.
 *
 * Memakai GD langsung, bukan pustaka tambahan — GD sudah ada di PHP yang
 * dipakai proyek ini, dan satu ketergantungan baru untuk satu operasi tidak
 * sepadan.
 */
class PenyimpananFoto
{
    public const RASIO = 16 / 9;
    public const DISK = 'public';
    public const KUALITAS = 82;

    /**
     * Simpan foto, kembalikan path relatif terhadap disk `public`.
     *
     * @param  string|null  $lama  path berkas sebelumnya; dihapus bila ada
     */
    public function simpan(UploadedFile $berkas, int $providerId, ?string $lama = null): string
    {
        $sumber = imagecreatefromstring(file_get_contents($berkas->getRealPath()));

        if ($sumber === false) {
            throw new \RuntimeException('Berkas gambar tidak terbaca.');
        }

        $lebarAsli = imagesx($sumber);
        $tinggiAsli = imagesy($sumber);

        // 16:9 dari lebar asli. Jangan pernah memperbesar — foto kecil tetap kecil.
        $lebarTarget = $lebarAsli;
        $tinggiTarget = (int) round($lebarAsli / self::RASIO);

        if ($tinggiTarget > $tinggiAsli) {
            $tinggiTarget = $tinggiAsli;
            $lebarTarget = (int) round($tinggiAsli * self::RASIO);
        }

        $kanvas = imagecreatetruecolor($lebarTarget, $tinggiTarget);

        // Latar putih: PNG transparan tidak boleh jadi hitam di JPEG.
        $putih = imagecolorallocate($kanvas, 255, 255, 255);
        imagefilledrectangle($kanvas, 0, 0, $lebarTarget, $tinggiTarget, $putih);

        $geserX = (int) (($lebarAsli - $lebarTarget) / 2);
        $geserY = (int) (($tinggiAsli - $tinggiTarget) / 2);

        imagecopy($kanvas, $sumber, 0, 0, $geserX, $geserY, $lebarTarget, $tinggiTarget);

        $path = 'sampul/'.$providerId.'/'.sha1(random_bytes(16)).'.jpg';

        ob_start();
        imagejpeg($kanvas, null, self::KUALITAS);
        $isi = ob_get_clean();

        Storage::disk(self::DISK)->put($path, $isi);

        imagedestroy($kanvas);
        imagedestroy($sumber);

        if ($lama !== null && $lama !== $path) {
            $this->hapus($lama);
        }

        return $path;
    }

    public function hapus(?string $path): void
    {
        if (blank($path)) {
            return;
        }

        Storage::disk(self::DISK)->delete($path);
    }

    /** URL publik sebuah path sampul, atau null bila kosong. */
    public static function url(?string $path): ?string
    {
        return blank($path) ? null : Storage::disk(self::DISK)->url($path);
    }
}
