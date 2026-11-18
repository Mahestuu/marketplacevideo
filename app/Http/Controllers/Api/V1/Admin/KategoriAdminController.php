<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanKategoriRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Pohon kategori dua tingkat. Lima induk dan sepuluh anaknya sudah ada dari
 * seeder; controller ini untuk menambah dan menonaktifkan.
 *
 * Tidak ada hapus baris: riwayat order merujuk kategori lewat layanan, dan
 * kategori yang hilang membuat laporan lama tidak bisa dibaca.
 */
class KategoriAdminController extends Controller
{
    use \Illuminate\Foundation\Auth\Access\AuthorizesRequests;

    public function daftar()
    {
        $induk = Category::induk()
            ->with(['children' => fn ($q) => $q->orderBy('sort')])
            ->withCount('services')
            ->orderBy('sort')
            ->get();

        return CategoryResource::collection($induk);
    }

    public function simpan(SimpanKategoriRequest $request): JsonResponse
    {
        $this->authorize('buat', Category::class);

        $kategori = Category::create([
            'parent_id' => $request->input('parentId'),
            'name' => $request->string('name')->value(),
            'slug' => $this->slugUnik($request->string('name')->value()),
            'icon' => $request->input('icon'),
            'sort' => (int) $request->input('sort', 0),
            'is_active' => true,
        ]);

        return (new CategoryResource($kategori->load('children')))
            ->response()
            ->setStatusCode(201);
    }

    public function ubah(SimpanKategoriRequest $request, Category $kategori): CategoryResource
    {
        // Slug tidak ikut berubah: URL kategori bisa sudah dibagikan.
        $kategori->update([
            'name' => $request->string('name')->value(),
            'icon' => $request->input('icon'),
            'sort' => (int) $request->input('sort', $kategori->sort),
        ]);

        return new CategoryResource($kategori->fresh()->load('children'));
    }

    public function hapus(Request $request, Category $kategori): JsonResponse
    {
        $this->authorize('hapus', $kategori);

        $dipakai = Service::where('category_id', $kategori->id)->exists()
            || Category::where('parent_id', $kategori->id)->exists();

        if ($dipakai) {
            return response()->json([
                'message' => 'Kategori masih dipakai layanan atau punya subkategori.',
            ], 409);
        }

        $kategori->update(['is_active' => false]);

        return response()->json(['message' => 'Kategori dinonaktifkan.']);
    }

    private function slugUnik(string $nama): string
    {
        $dasar = Str::slug($nama) ?: 'kategori';
        $calon = $dasar;
        $n = 1;

        while (Category::where('slug', $calon)->exists()) {
            $calon = $dasar.'-'.$n;
            $n++;
        }

        return $calon;
    }
}
