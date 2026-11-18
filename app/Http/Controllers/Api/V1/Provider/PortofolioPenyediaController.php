<?php

namespace App\Http\Controllers\Api\V1\Provider;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanKaryaRequest;
use App\Http\Requests\UnggahFotoRequest;
use App\Http\Resources\KaryaResource;
use App\Models\PortfolioItem;
use App\Services\PenyimpananFoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Kelola karya portofolio milik sendiri.
 *
 * `provider_id` selalu dari sesi, tidak pernah dari masukan — satu baris
 * yang lupa dijaga di sini berarti orang bisa memasang karya atas nama
 * editor lain.
 */
class PortofolioPenyediaController extends Controller
{
    public function __construct(private readonly PenyimpananFoto $foto) {}

    public function daftar(Request $request)
    {
        $karya = PortfolioItem::with('category')
            ->where('provider_id', $request->user()->id)
            ->orderBy('sort')
            ->orderByDesc('id')
            ->get();

        return KaryaResource::collection($karya);
    }

    public function simpan(SimpanKaryaRequest $request): JsonResponse
    {
        $this->pastikanEditor($request);

        $karya = PortfolioItem::create([
            'provider_id' => $request->user()->id,
            'title' => $request->string('title')->value(),
            'video_url' => $request->string('videoUrl')->value(),
            'video_source' => PortfolioItem::SUMBER_TAUTAN,
            'format' => $request->string('format')->value(),
            'duration_seconds' => $request->input('durationSeconds'),
            'category_id' => $request->input('categoryId'),
            'description' => $request->input('description'),
            'sort' => (int) PortfolioItem::where('provider_id', $request->user()->id)->max('sort') + 1,
        ]);

        return (new KaryaResource($karya->load('category')))
            ->response()
            ->setStatusCode(201);
    }

    public function ubah(SimpanKaryaRequest $request, PortfolioItem $karya): KaryaResource
    {
        $this->pastikanMilik($request, $karya);

        $karya->update([
            'title' => $request->string('title')->value(),
            'video_url' => $request->string('videoUrl')->value(),
            'format' => $request->string('format')->value(),
            'duration_seconds' => $request->input('durationSeconds'),
            'category_id' => $request->input('categoryId'),
            'description' => $request->input('description'),
        ]);

        return new KaryaResource($karya->fresh()->load('category'));
    }

    public function hapus(Request $request, PortfolioItem $karya): JsonResponse
    {
        $this->pastikanMilik($request, $karya);

        $this->foto->hapus($karya->cover_path);
        $karya->delete();

        return response()->json(['message' => 'Karya dihapus.']);
    }

    public function unggahSampul(UnggahFotoRequest $request, PortfolioItem $karya): KaryaResource
    {
        $this->pastikanMilik($request, $karya);

        $karya->update([
            'cover_path' => $this->foto->simpan(
                $request->file('foto'), $request->user()->id, $karya->cover_path,
            ),
        ]);

        return new KaryaResource($karya->fresh()->load('category'));
    }

    public function unggahSampulProfil(UnggahFotoRequest $request): JsonResponse
    {
        $this->pastikanEditor($request);

        $profil = $request->user()->providerProfile;

        $profil->update([
            'cover_path' => $this->foto->simpan(
                $request->file('foto'), $request->user()->id, $profil->cover_path,
            ),
        ]);

        return response()->json(['message' => 'Sampul diperbarui.']);
    }

    private function pastikanEditor(Request $request): void
    {
        abort_unless($request->user()->providerProfile()->exists(), 403,
            'Anda belum membuka jasa.');
    }

    private function pastikanMilik(Request $request, PortfolioItem $karya): void
    {
        $this->pastikanEditor($request);
        abort_unless($karya->provider_id === $request->user()->id, 403,
            'Karya ini bukan milik Anda.');
    }
}
