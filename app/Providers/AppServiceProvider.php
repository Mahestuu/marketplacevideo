<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\Service;
use App\Policies\CategoryPolicy;
use App\Policies\ConversationPolicy;
use App\Policies\DisputePolicy;
use App\Policies\OrderPolicy;
use App\Policies\ServicePolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Order::class, OrderPolicy::class);
        Gate::policy(Service::class, ServicePolicy::class);
        Gate::policy(Conversation::class, ConversationPolicy::class);
        Gate::policy(Dispute::class, DisputePolicy::class);
        Gate::policy(Category::class, CategoryPolicy::class);

        // Penawaran tidak punya Policy sendiri: wewenangnya melekat pada
        // percakapan tempat ia hidup, dan ConversationPolicy yang memutuskan.
        Gate::policy(\App\Models\Offer::class, ConversationPolicy::class);

        // Kemampuan yang tidak terikat satu baris data.
        Gate::define('aksesAdmin', fn ($user) => $user->isAdmin());
        Gate::define('ubahPengaturan', fn ($user) => $user->isSuperAdmin());
        Gate::define('ubahPeran', fn ($user, $target) => $user->isSuperAdmin() && $user->id !== $target->id);
        Gate::define('verifikasiPenyedia', fn ($user) => $user->isAdmin());
        Gate::define('buatLayanan', fn ($user) => $user->bisaJual());
    }
}
