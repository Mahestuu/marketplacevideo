<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirect;
use Throwable;

/**
 * Login lewat Google. Alur: frontend membuka /auth/google/redirect di jendela
 * penuh, Google mengembalikan ke /auth/google/callback, lalu kita mengalihkan
 * kembali ke FRONTEND_URL dengan hasilnya. SPA tidak pernah menyentuh token.
 */
class GoogleAuthController extends Controller
{
    public function redirect(): SymfonyRedirect|RedirectResponse
    {
        $depan = rtrim((string) config('app.frontend_url'), '/');

        if (! config('services.google.client_id') || ! config('services.google.client_secret')) {
            return redirect("{$depan}/masuk?gagal=belum-diatur");
        }

        return Socialite::driver('google')
            ->stateless()
            ->with(['prompt' => 'select_account'])
            ->redirect();
    }

    public function callback(): RedirectResponse
    {
        $depan = rtrim((string) config('app.frontend_url'), '/');

        try {
            $google = Socialite::driver('google')->stateless()->user();
        } catch (Throwable $e) {
            Log::warning('Login Google gagal di tahap penukaran token.', ['pesan' => $e->getMessage()]);

            return redirect("{$depan}/masuk?gagal=google");
        }

        $email = $google->getEmail();

        if (! $email) {
            return redirect("{$depan}/masuk?gagal=email");
        }

        // Google bisa memberi email yang belum diverifikasi. Menerimanya berarti
        // siapa pun bisa mengaku memiliki alamat itu.
        $mentah = $google->getRaw();
        if (array_key_exists('email_verified', $mentah) && $mentah['email_verified'] === false) {
            return redirect("{$depan}/masuk?gagal=email");
        }

        $user = User::where('google_id', $google->getId())->first()
            ?? User::where('email', $email)->first();

        if ($user) {
            if ($user->status === User::STATUS_DITANGGUHKAN) {
                return redirect("{$depan}/masuk?gagal=ditangguhkan");
            }
            if ($user->status === User::STATUS_TERTUNDA) {
                return redirect("{$depan}/masuk?gagal=tertunda");
            }

            $user->forceFill([
                'google_id' => $google->getId(),
                'avatar' => $user->avatar ?: $google->getAvatar(),
                'email_verified_at' => $user->email_verified_at ?? now(),
                'last_seen_at' => now(),
            ])->save();
        } else {
            $user = User::create([
                'name' => $google->getName() ?: str($email)->before('@')->value(),
                'email' => $email,
                'password' => null,
                'google_id' => $google->getId(),
                'avatar' => $google->getAvatar(),
                'role' => User::ROLE_USER,
                'status' => User::STATUS_AKTIF,
                'email_verified_at' => now(),
                'last_seen_at' => now(),
            ]);
        }

        Auth::login($user, true);
        request()->session()->regenerate();

        return redirect("{$depan}/dashboard");
    }
}
