<?php

namespace App\Http\Controllers\Api\V1\Provider;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanLayananRequest;
use App\Http\Resources\LayananSayaResource;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Kelola layanan milik sendiri.
 *
 * Hapus berarti sembunyikan, bukan hapus baris: riwayat order merujuk
 * layanan ini lewat snapshot, dan menghapusnya membuat tautan lama mati.
 */
class LayananPenyediaController extends Controller
{
    public function daftar(Request $request)
    {
        $layanan = Service::with('category')
            ->where('provider_id', $request->user()->id)
            ->orderByDesc('id')
            ->get();

        return LayananSayaResource::collection($layanan);
    }

    public function simpan(SimpanLayananRequest $request): JsonResponse
    {
        $this->pastikanEditor($request);

        $layanan = Service::create([
            'provider_id' => $request->user()->id,
            'category_id' => $request->input('categoryId'),
            'format' => $request->string('format')->value(),
            'title' => $request->string('title')->value(),
            'slug' => $this->slugUnik($request->string('title')->value()),
            'description' => $request->string('description')->value(),
            'price_from' => $request->input('priceFrom'),
            'delivery_days' => $request->input('deliveryDays'),
            'revisions' => $request->input('revisions'),
            'includes' => $request->input('includes', []),
            'status' => Service::STATUS_AKTIF,
        ]);

        return (new LayananSayaResource($layanan->load('category')))
            ->response()
            ->setStatusCode(201);
    }

    public function ubah(SimpanLayananRequest $request, Service $layanan): LayananSayaResource
    {
        $this->pastikanMilik($request, $layanan);

        // Slug tidak ikut berubah saat judul berubah: URL layanan bisa sudah
        // dibagikan, dan tautan mati lebih buruk daripada slug yang tidak rapi.
        $layanan->update([
            'category_id' => $request->input('categoryId'),
            'format' => $request->string('format')->value(),
            'title' => $request->string('title')->value(),
            'description' => $request->string('description')->value(),
            'price_from' => $request->input('priceFrom'),
            'delivery_days' => $request->input('deliveryDays'),
            'revisions' => $request->input('revisions'),
            'includes' => $request->input('includes', []),
        ]);

        return new LayananSayaResource($layanan->fresh()->load('category'));
    }

    public function hapus(Request $request, Service $layanan): JsonResponse
    {
        $this->pastikanMilik($request, $layanan);

        $layanan->update(['status' => Service::STATUS_DISEMBUNYIKAN]);

        return response()->json(['message' => 'Layanan disembunyikan.']);
    }

    private function slugUnik(string $judul): string
    {
        $dasar = Str::slug($judul) ?: 'layanan';
        $calon = $dasar;
        $n = 1;

        while (Service::where('slug', $calon)->exists()) {
            $calon = $dasar.'-'.$n;
            $n++;
        }

        return $calon;
    }

    private function pastikanEditor(Request $request): void
    {
        abort_unless($request->user()->providerProfile()->exists(), 403,
            'Anda belum membuka jasa.');
    }

    private function pastikanMilik(Request $request, Service $layanan): void
    {
        $this->pastikanEditor($request);
        abort_unless($layanan->provider_id === $request->user()->id, 403,
            'Layanan ini bukan milik Anda.');
    }
}
