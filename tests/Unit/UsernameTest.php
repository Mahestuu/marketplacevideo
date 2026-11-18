<?php

namespace Tests\Unit;

use App\Support\Username;
use PHPUnit\Framework\TestCase;

class UsernameTest extends TestCase
{
    public function test_menurunkan_dari_nama(): void
    {
        $this->assertSame('budi-santoso', Username::dari('Budi Santoso'));
    }

    public function test_membuang_karakter_aneh(): void
    {
        // Str::slug membuang apostrof tanpa menyisakan tanda hubung.
        $this->assertSame('budis-edit', Username::dari('  Budi’s  Edit!! '));
    }

    public function test_menolak_kata_terlarang_dengan_akhiran(): void
    {
        $this->assertNotSame('dashboard', Username::dari('Dashboard'));
        $this->assertStringStartsWith('dashboard', Username::dari('Dashboard'));
    }

    public function test_kata_terlarang_case_insensitive(): void
    {
        foreach (['Dashboard', 'DASHBOARD', 'dashboard'] as $n) {
            $this->assertNotContains(mb_strtolower(Username::dari($n)), Username::TERLARANG);
        }
    }

    public function test_memotong_40_karakter(): void
    {
        $this->assertLessThanOrEqual(40, strlen(Username::dari(str_repeat('a', 80))));
    }

    public function test_nama_kosong_jadi_editor(): void
    {
        $this->assertSame('editor', Username::dari('!!!'));
    }
}
