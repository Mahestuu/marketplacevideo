<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:190', Rule::unique('users', 'email')],
            'password' => ['required', 'confirmed', Password::min(9)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            // Peran TIDAK PERNAH dibaca dari masukan. Pendaftaran selalu user biasa.
            'role' => User::ROLE_USER,
            // Niatnya dibaca dari tab yang dipilih: "Saya pembuat jasa" atau
            // "Saya pemesan". Bukan dari masukan bebas — hanya dua nilai sah.
            'account_type' => $request->input('accountType') === 'provider'
                ? User::TIPE_PROVIDER
                : User::TIPE_CUSTOMER,
            'status' => User::STATUS_AKTIF,
            'email_verified_at' => now(),
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'user' => $this->bentuk($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // Pesan sengaja sama untuk email tidak dikenal dan sandi salah:
        // membedakannya memberi tahu penyerang email mana yang terdaftar.
        if (! $user || ! $user->password || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'Email atau kata sandi tidak cocok.',
            ]);
        }

        if ($user->status === User::STATUS_TERTUNDA) {
            return response()->json([
                'message' => 'Akun Anda masih menunggu verifikasi. Kami akan memberi tahu lewat email.',
            ], 403);
        }

        if ($user->status === User::STATUS_DITANGGUHKAN) {
            return response()->json([
                'message' => 'Akun Anda ditangguhkan. Hubungi dukungan untuk meninjau kembali.',
            ], 403);
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();
        $user->forceFill(['last_seen_at' => now()])->save();

        return response()->json([
            'user' => $this->bentuk($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->bentuk($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Anda sudah keluar.']);
    }

    /**
     * Bentuk pengguna untuk frontend. Tidak pernah memuat password,
     * remember_token, maupun google_id.
     *
     * @return array<string, mixed>
     */
    private function bentuk(User $user): array
    {
        $profil = $user->providerProfile;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'status' => $user->status,
            'accountType' => $user->account_type,
            'avatarUrl' => $user->avatar,
            'phone' => $user->phone,
            'inisial' => $user->inisial,
            'bisaJual' => $user->bisaJual(),
            'providerProfile' => $profil ? [
                'username' => $profil->username,
                'displayName' => $profil->display_name,
                'bio' => $profil->bio,
                'skills' => $profil->skills ?? [],
                'city' => $profil->city,
                'verificationStatus' => $profil->verification_status,
                'verificationNote' => $profil->verification_note,
                'ratingAvg' => (float) $profil->rating_avg,
                'reviewCount' => $profil->review_count,
                'ordersDone' => $profil->orders_done,
                'disputesLost' => $profil->disputes_lost,
                'bankName' => $profil->bank_name,
                'bankAccountMasked' => $profil->bank_account
                    ? str_repeat('•', max(strlen($profil->bank_account) - 4, 0)).substr($profil->bank_account, -4)
                    : null,
                'submittedAt' => $profil->verification_submitted_at?->toIso8601String(),
                'verifiedAt' => $profil->verified_at?->toIso8601String(),
                'portfolioUrl' => $profil->portfolio_url,
            ] : null,
        ];
    }
}
