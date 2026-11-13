<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisputeResource;
use App\Http\Resources\ProviderCardResource;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $this->authorize('aksesAdmin');

        return response()->json([
            'data' => [
                'pendingVerifications' => ProviderProfile::where('verification_status', ProviderProfile::STATUS_MENUNGGU)->count(),
                'openDisputes' => Dispute::terbuka()->count(),
                'totalUsers' => User::count(),
                'activeOrders' => Order::aktif()->count(),
                'lateOrders' => Order::terlambat()->count(),
            ],
        ]);
    }

    public function verifications(Request $request): AnonymousResourceCollection
    {
        $this->authorize('aksesAdmin');

        $data = ProviderProfile::where('verification_status', ProviderProfile::STATUS_MENUNGGU)
            ->with('user')
            ->orderBy('created_at')
            ->get();

        return ProviderCardResource::collection($data);
    }

    public function disputes(Request $request): AnonymousResourceCollection
    {
        $this->authorize('aksesAdmin');

        $q = Dispute::with(['order', 'opener', 'decisions.decider', 'attachments'])
            ->orderByDesc('opened_at');

        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return DisputeResource::collection($q->get());
    }

    /**
     * Daftar pengguna untuk halaman admin. Pencarian dilakukan di server supaya
     * admin bisa mencari di luar 20 baris pertama.
     */
    public function users(Request $request): JsonResponse
    {
        $this->authorize('aksesAdmin');

        $q = User::query()->with('providerProfile')->orderByDesc('created_at');

        if ($cari = $request->query('q')) {
            $q->where(fn ($w) => $w
                ->where('name', 'like', "%{$cari}%")
                ->orWhere('email', 'like', "%{$cari}%"));
        }

        if ($peran = $request->query('role')) {
            $q->where('role', $peran);
        }

        $total = (clone $q)->count();

        $data = $q->limit(100)->get()->map(fn (User $u) => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'role' => $u->role,
            'status' => $u->status,
            'avatarUrl' => $u->avatar,
            'inisial' => $u->inisial,
            'verificationStatus' => $u->providerProfile?->verification_status,
            'createdAt' => $u->created_at?->toIso8601String(),
        ]);

        return response()->json(['data' => $data, 'total' => $total]);
    }
}
