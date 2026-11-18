<?php

namespace App\Policies;

use App\Models\Dispute;
use App\Models\User;

class DisputePolicy
{
    public function view(User $user, Dispute $dispute): bool
    {
        return $user->isAdmin()
            || $dispute->opened_by === $user->id
            || $dispute->order->customer_id === $user->id
            || $dispute->order->provider_id === $user->id;
    }

    public function putus(User $user, Dispute $dispute): bool
    {
        return $user->isAdmin()
            && in_array($dispute->status, [Dispute::TERBUKA, Dispute::DIPERIKSA], true);
    }

    /**
     * Tanggapan di dalam sengketa hanya untuk dua pihak yang bertransaksi.
     * Admin memutuskan, tidak ikut berdebat — kalau admin ikut menulis di
     * thread, keputusannya tidak lagi terbaca sebagai keputusan.
     */
    public function balasSengketa(User $user, Dispute $dispute): bool
    {
        return $this->view($user, $dispute) && ! $user->isAdmin();
    }
}
