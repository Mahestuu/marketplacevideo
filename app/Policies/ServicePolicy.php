<?php

namespace App\Policies;

use App\Models\Service;
use App\Models\User;

class ServicePolicy
{
    public function view(?User $user, Service $service): bool
    {
        if ($service->status === Service::STATUS_AKTIF) {
            return true;
        }

        return $user !== null
            && ($user->id === $service->provider_id || $user->isAdmin());
    }

    public function ubah(User $user, Service $service): bool
    {
        return $user->id === $service->provider_id || $user->isAdmin();
    }

    public function hapus(User $user, Service $service): bool
    {
        return $this->ubah($user, $service);
    }

    /** Membuat layanan baru: harus penyedia terverifikasi. */
    public function buatLayanan(User $user): bool
    {
        return $user->bisaJual();
    }
}
