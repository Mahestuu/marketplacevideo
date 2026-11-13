<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ServiceResource;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CatalogController extends Controller
{
    public function categories(): AnonymousResourceCollection
    {
        $data = Category::whereNull('parent_id')
            ->where('is_active', true)
            ->with(['children' => fn ($q) => $q->where('is_active', true)->orderBy('sort')->withCount('services')])
            ->withCount('services')
            ->orderBy('sort')
            ->get();

        return CategoryResource::collection($data);
    }

    public function services(Request $request): AnonymousResourceCollection
    {
        $q = Service::query()
            ->aktif()
            ->with(['category', 'provider.providerProfile'])
            ->withCount('portfolio');

        if ($slug = $request->query('category')) {
            $kategori = Category::where('slug', $slug)->first();
            if ($kategori) {
                // Kategori induk ikut menarik layanan dari anak-anaknya.
                $id = $kategori->children()->pluck('id')->push($kategori->id);
                $q->whereIn('category_id', $id);
            }
        }

        if ($cari = $request->query('q')) {
            $q->where(fn ($w) => $w
                ->where('title', 'like', "%{$cari}%")
                ->orWhere('description', 'like', "%{$cari}%"));
        }

        if ($penyedia = $request->query('provider')) {
            $q->where('provider_id', (int) $penyedia);
        }

        $urut = $request->query('sort', 'baru');
        match ($urut) {
            'murah' => $q->orderBy('price_from'),
            'mahal' => $q->orderByDesc('price_from'),
            'populer' => $q->orderByDesc('views'),
            default => $q->latest(),
        };

        return ServiceResource::collection($q->paginate(12)->withQueryString());
    }

    public function service(string $slug): ServiceResource
    {
        $layanan = Service::where('slug', $slug)
            ->aktif()
            ->with([
                'category.parent',
                'provider.providerProfile',
                'portfolio' => fn ($q) => $q->orderBy('sort'),
            ])
            ->firstOrFail();

        return new ServiceResource($layanan);
    }
}
