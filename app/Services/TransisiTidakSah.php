<?php

namespace App\Services;

use RuntimeException;

/**
 * Transisi status yang tidak ada di peta bukan kelonggaran yang perlu
 * ditangani; ia tanda pemanggil salah tempat.
 */
class TransisiTidakSah extends RuntimeException
{
    public static function dari(string $dari, string $ke): self
    {
        return new self("Tidak bisa memindahkan order dari {$dari} ke {$ke}.");
    }
}
