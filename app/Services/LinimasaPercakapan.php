<?php

namespace App\Services;

use App\Http\Resources\MessageResource;
use App\Http\Resources\OfferResource;
use App\Models\Conversation;

/**
 * Menggabungkan pesan dan penawaran menjadi satu urutan.
 *
 * Dua daftar terpisah memaksa orang menebak kapan sebuah penawaran muncul di
 * tengah percakapan. Satu linimasa menghapus tebakan itu. `id` dipakai sebagai
 * pemutus seri karena dua baris bisa lahir pada detik yang sama dan urutan
 * yang berubah-ubah antar pemuatan membuat thread terasa rusak.
 */
class LinimasaPercakapan
{
    public function untuk(Conversation $percakapan): array
    {
        $pesan = $percakapan->messages()
            ->with('sender')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn ($p) => [
                'jenis' => 'pesan',
                'id' => $p->id,
                'createdAt' => $p->created_at?->toIso8601String(),
                'data' => (new MessageResource($p))->resolve(),
            ]);

        $penawaran = $percakapan->offers()
            ->with('creator')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn ($o) => [
                'jenis' => 'penawaran',
                'id' => $o->id,
                'createdAt' => $o->created_at?->toIso8601String(),
                'data' => (new OfferResource($o))->resolve(),
            ]);

        return $pesan->concat($penawaran)
            ->sort(fn (array $a, array $b) => [$a['createdAt'], $a['id']] <=> [$b['createdAt'], $b['id']])
            ->values()
            ->all();
    }
}
