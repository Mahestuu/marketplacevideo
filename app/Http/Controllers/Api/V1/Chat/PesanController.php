<?php

namespace App\Http\Controllers\Api\V1\Chat;

use App\Http\Controllers\Controller;
use App\Http\Requests\KirimPesanRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PesanController extends Controller
{
    use AuthorizesRequests;

    /**
     * Kirim satu pesan teks.
     *
     * Cuplikan 160 karakter disimpan di percakapan supaya daftar thread bisa
     * tampil tanpa memuat seluruh isi setiap thread.
     */
    public function kirim(KirimPesanRequest $request, string $code): MessageResource
    {
        $percakapan = Conversation::where('code', $code)->firstOrFail();
        $this->authorize('kirim', $percakapan);

        $pesan = $percakapan->messages()->create([
            'sender_id' => $request->user()->id,
            'type' => Message::TIPE_TEKS,
            'body' => trim($request->string('body')->toString()),
        ]);

        $percakapan->last_message_at = now();
        $percakapan->last_message_preview = mb_substr($pesan->body, 0, 160);
        $percakapan->aktifkanKembali();
        $percakapan->save();

        return new MessageResource($pesan->load('sender'));
    }

    /**
     * Tandai pesan pihak lain sebagai dibaca. Pesan sendiri tidak dihitung —
     * kalau ikut, angka "belum dibaca" tidak pernah bisa mencapai nol.
     */
    public function tandaiDibaca(Request $request, string $code): JsonResponse
    {
        $percakapan = Conversation::where('code', $code)->firstOrFail();
        $this->authorize('view', $percakapan);

        $jumlah = $percakapan->messages()
            ->where('sender_id', '!=', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['dibaca' => $jumlah]);
    }
}
