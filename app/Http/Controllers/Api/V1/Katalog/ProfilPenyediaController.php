<?php

namespace App\Http\Controllers\Api\V1\Katalog;

use App\Http\Controllers\Controller;
use App\Http\Resources\KaryaResource;
use App\Http\Resources\ProfilPenyediaResource;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use Illuminate\Http\Request;

/**
 * Halaman profil publik editor — pusat situs ini.
 *
 * Semua data di sini boleh dibaca siapa pun. Yang tidak boleh: rekening bank,
 * email, nomor telepon. Itu sebabnya profil memakai Resource sendiri, bukan
 * mewarisi bentuk tabel provider_profiles.
 */
class ProfilPenyediaController extends Controller
{
    public function tampil(string $username): ProfilPenyediaResource
    {
        $profil = ProviderProfile::with('user')
            ->withCount('portfolio')
            ->where('username', $username)
            ->firstOrFail();

        $profil->harga_mulai = Service::where('provider_id', $profil->user_id)
            ->where('status', Service::STATUS_AKTIF)
            ->min('price_from');

        return new ProfilPenyediaResource($profil);
    }

    public function portofolio(string $username, Request $request)
    {
        $profil = ProviderProfile::where('username', $username)->firstOrFail();
        $format = $request->query('format');

        $karya = PortfolioItem::with('category')
            ->where('provider_id', $profil->user_id)
            ->when($format === PortfolioItem::FORMAT_SHORT || $format === PortfolioItem::FORMAT_LONG,
                fn ($q) => $q->where('format', $format))
            ->orderBy('sort')
            ->orderByDesc('id')
            ->get();

        return KaryaResource::collection($karya);
    }
}
