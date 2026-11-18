<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

class CategoryPolicy
{
    public function ubah(User $user, Category $category): bool
    {
        return $user->isAdmin();
    }

    public function buat(User $user): bool
    {
        return $user->isAdmin();
    }

    public function hapus(User $user, Category $category): bool
    {
        return $user->isAdmin() && $category->children()->doesntExist();
    }
}
