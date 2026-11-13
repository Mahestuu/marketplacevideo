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
}
