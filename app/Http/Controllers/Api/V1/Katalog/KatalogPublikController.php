<?php

namespace App\Http\Controllers\Api\V1\Katalog;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\EditorKartuResource;
use App\Models\Category;
use App\Models\ProviderProfile;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Katalog publik: pohon kategori dan daftar editor tersaring.
 *
 * Semua endpoint di sini terbuka tanpa masuk. Halaman profil yang menuntut
 * login membuat portofolio tidak berguna — dan portofolio adalah alasan situs
 * ini ada.
 */
class KatalogPublikController extends Controller
{
    /** Satu kategori induk beserta anak-anaknya dan jumlah editor per anak. */
    public function kategori(string $slug): CategoryResource
    {
        $kategori = Category::where('slug', $slug)
            ->with(['children' => fn ($q) => $q
                ->where('is_active', true)
                ->orderBy('sort')
                ->withCount('services')])
            ->firstOrFail();

        $kategori->loadCount('services');

        return new CategoryResource($kategori);
    }

    /** Daftar editor, disaring kategori dan format, diurutkan sesuai permintaan. */
    public function editor(Request $request)
    {
        $idKategori = $this->idKategori($request->query('category'));
        $format = $request->query('format');

        $q = ProviderProfile::query()
            ->tampil()
            ->with('user');

        if ($idKategori !== []) {
            $q->where(fn ($w) => $w
                ->whereHas('services', fn ($s) => $s
                    ->where('status', Service::STATUS_AKTIF)
                    ->whereIn('category_id', $idKategori))
                ->orWhereHas('portfolio', fn ($p) => $p->whereIn('category_id', $idKategori)));
        }

        if ($format === Service::FORMAT_SHORT || $format === Service::FORMAT_LONG) {
            $formatSah = [$format, Service::FORMAT_KEDUANYA];
            $q->where(fn ($w) => $w
                ->whereHas('services', fn ($s) => $s
                    ->where('status', Service::STATUS_AKTIF)
                    ->whereIn('format', $formatSah))
                ->orWhereHas('portfolio', fn ($p) => $p->where('format', $format)));
        }

        if ($cari = trim((string) $request->query('q'))) {
            $q->where(fn ($w) => $w
                ->where('display_name', 'like', "%{$cari}%")
                ->orWhere('city', 'like', "%{$cari}%")
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$cari}%"))
                ->orWhereHas('services', fn ($s) => $s->where('title', 'like', "%{$cari}%"))
                ->orWhereHas('portfolio', fn ($p) => $p->where('title', 'like', "%{$cari}%")));
        }

        $this->urutkan($q, (string) $request->query('sort', 'terbukti'));

        $halaman = $q->paginate(12)->withQueryString();

        // Harga mulai dihitung dari kategori yang sedang dibuka.
        $ids = $halaman->pluck('user_id')->all();
        $harga = Service::query()
            ->whereIn('provider_id', $ids)
            ->where('status', Service::STATUS_AKTIF)
            ->when($idKategori !== [], fn ($s) => $s->whereIn('category_id', $idKategori))
            ->groupBy('provider_id')
            ->pluck(DB::raw('min(price_from)'), 'provider_id');

        foreach ($halaman as $baris) {
            $baris->harga_mulai = $harga[$baris->user_id] ?? null;
        }

        return EditorKartuResource::collection($halaman);
    }

    /**
     * Id kategori yang dipakai menyaring. Kategori induk ikut menarik anaknya,
     * karena editor menempel ke anak, bukan ke induk.
     *
     * @return int[]
     */
    private function idKategori(?string $slug): array
    {
        if (blank($slug)) {
            return [];
        }

        $kategori = Category::where('slug', $slug)->first();

        if (! $kategori) {
            return [];
        }

        return $kategori->children()->pluck('id')->push($kategori->id)->all();
    }

    private function urutkan($q, string $urut): void
    {
        match ($urut) {
            'rating' => $q->orderByDesc('rating_avg')->orderByDesc('review_count'),
            'terbaru' => $q->latest(),
            'termurah' => $q->orderBy(
                Service::select('price_from')
                    ->whereColumn('services.provider_id', 'provider_profiles.user_id')
                    ->where('services.status', Service::STATUS_AKTIF)
                    ->orderBy('price_from')
                    ->limit(1)
            ),
            // Bawaan: yang sudah terbukti lebih dulu. Editor baru disisipkan
            // oleh pemanggil di sisi tampilan, bukan dibuang dari hasil.
            default => $q->orderByDesc('orders_done')->orderByDesc('rating_avg'),
        };
    }
}
