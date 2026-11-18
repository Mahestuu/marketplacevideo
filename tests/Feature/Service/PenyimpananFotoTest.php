<?php

namespace Tests\Feature\Service;

use App\Services\PenyimpananFoto;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PenyimpananFotoTest extends TestCase
{
    public function test_menyimpan_dan_memotong_16_9(): void
    {
        Storage::fake('public');
        $berkas = UploadedFile::fake()->image('foto.jpg', 900, 1200);

        $path = (new PenyimpananFoto)->simpan($berkas, 7);

        Storage::disk('public')->assertExists($path);
        $this->assertStringStartsWith('sampul/7/', $path);
        [$w, $h] = getimagesizefromstring(Storage::disk('public')->get($path));
        $this->assertEqualsWithDelta(16 / 9, $w / $h, 0.02);
    }

    public function test_nama_berkas_di_hash_bukan_nama_asli(): void
    {
        Storage::fake('public');
        $berkas = UploadedFile::fake()->image('rahasia-pribadi.jpg', 320, 180);
        $path = (new PenyimpananFoto)->simpan($berkas, 1);
        $this->assertStringNotContainsString('rahasia', $path);
    }

    public function test_menghapus_berkas_lama_saat_diganti(): void
    {
        Storage::fake('public');
        $s = new PenyimpananFoto;
        $lama = $s->simpan(UploadedFile::fake()->image('a.jpg', 320, 180), 3);
        $baru = $s->simpan(UploadedFile::fake()->image('b.jpg', 320, 180), 3, $lama);

        Storage::disk('public')->assertMissing($lama);
        Storage::disk('public')->assertExists($baru);
    }

    public function test_foto_kecil_tidak_diperbesar(): void
    {
        Storage::fake('public');
        $path = (new PenyimpananFoto)->simpan(UploadedFile::fake()->image('k.jpg', 160, 90), 2);
        [$w] = getimagesizefromstring(Storage::disk('public')->get($path));
        $this->assertSame(160, $w);
    }
}
