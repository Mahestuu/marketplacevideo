<?php

namespace App\Http\Controllers\Api\V1\Provider;

use App\Http\Controllers\Controller;
use App\Http\Requests\BukaJasaRequest;
use App\Http\Resources\ProfilPenyediaResource;
use App\Models\ProviderProfile;
use App\Support\Username;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Mengubah user biasa menjadi editor. Profil tidak dibuat saat mendaftar:
 * sebagian besar pengguna situs ini adalah customer, dan profil editor kosong
 * yang tidak pernah memasang apa pun hanya mengotori katalog.
 */
class BukaJasaController extends Controller
{
    public function simpan(BukaJasaRequest $request): JsonResponse
    {
        $user = $request->user();

        if ($user->providerProfile()->exists()) {
            return response()->json(['message' => 'Anda sudah membuka jasa.'], 409);
        }

        // Buka jasa hanya untuk akun yang mendaftar sebagai pembuat jasa.
        // Tanpa gerbang ini, pelanggan bisa menjadi editor lewat satu tombol
        // di dasbornya — dan dasbor pelanggan dipenuhi ajakan yang salah.
        if (! $user->pembuatJasa()) {
            return response()->json([
                'message' => 'Akun ini terdaftar sebagai pelanggan. Daftar akun baru lewat tab "Saya pembuat jasa" untuk mulai menawarkan jasa.',
            ], 403);
        }

        $profil = ProviderProfile::create([
            'user_id' => $user->id,
            'username' => $this->usernameUnik($request->string('displayName')->value()),
            'display_name' => $request->string('displayName')->value(),
            'bio' => $request->input('bio'),
            'city' => $request->input('city'),
            'skills' => $request->input('skills', []),
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);

        return (new ProfilPenyediaResource($profil->load('user')))
            ->response()
            ->setStatusCode(201);
    }

    /** Username dasar dari nama, ditambah akhiran angka sampai tidak bentrok. */
    private function usernameUnik(string $nama): string
    {
        $dasar = Username::dari($nama);
        $calon = $dasar;
        $n = 1;

        while (ProviderProfile::where('username', $calon)->exists()) {
            $calon = $dasar.'-'.$n;
            $n++;
        }

        return $calon;
    }
}
