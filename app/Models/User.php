<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    public const ROLE_USER = 'user';
    public const ROLE_ADMIN = 'admin';
    public const ROLE_SUPER_ADMIN = 'super_admin';

    public const STATUS_AKTIF = 'aktif';
    public const STATUS_TERTUNDA = 'tertunda';
    public const STATUS_DITANGGUHKAN = 'ditangguhkan';

    /**
     * Niat akun, dicatat saat mendaftar. Berbeda dari `role`: `role` soal hak
     * akses (user/admin), `account_type` soal apa yang orang ini datang untuk
     * lakukan. Pelanggan yang ingin berjualan mendaftar ulang lewat tab
     * "Saya pembuat jasa" — bukan menekan tombol di dasbor pelanggan.
     */
    public const TIPE_CUSTOMER = 'customer';
    public const TIPE_PROVIDER = 'provider';

    protected $fillable = [
        'name', 'email', 'password', 'role', 'account_type', 'google_id', 'avatar',
        'phone', 'status', 'email_verified_at', 'last_seen_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function providerProfile(): HasOne
    {
        return $this->hasOne(ProviderProfile::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'provider_id');
    }

    public function portfolioItems(): HasMany
    {
        return $this->hasMany(PortfolioItem::class, 'provider_id');
    }

    public function ordersAsCustomer(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id');
    }

    public function ordersAsProvider(): HasMany
    {
        return $this->hasMany(Order::class, 'provider_id');
    }

    public function conversationsAsCustomer(): HasMany
    {
        return $this->hasMany(Conversation::class, 'customer_id');
    }

    public function conversationsAsProvider(): HasMany
    {
        return $this->hasMany(Conversation::class, 'provider_id');
    }

    public function isAdmin(): bool
    {
        return in_array($this->role, [self::ROLE_ADMIN, self::ROLE_SUPER_ADMIN], true);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === self::ROLE_SUPER_ADMIN;
    }

    public function isDitangguhkan(): bool
    {
        return $this->status === self::STATUS_DITANGGUHKAN;
    }

    /** Bisa berjualan hanya bila punya profil penyedia DAN sudah disetujui. */
    public function bisaJual(): bool
    {
        // Editor boleh memasang karya dan layanan sejak profilnya dibuat.
        // Verifikasi adalah syarat MENERIMA order, bukan syarat memasang —
        // kalau tidak, katalog kosong sampai Gelombang 5 selesai.
        $status = $this->providerProfile?->verification_status;

        return $status !== null && $status !== ProviderProfile::STATUS_DITOLAK;
    }

    /** Akun ini mendaftar sebagai pembuat jasa, bukan pelanggan. */
    public function pembuatJasa(): bool
    {
        return $this->account_type === self::TIPE_PROVIDER;
    }

    public function getInisialAttribute(): string
    {
        $bagian = preg_split('/\s+/', trim($this->name));
        return collect($bagian)->take(2)->map(fn ($b) => mb_strtoupper(mb_substr($b, 0, 1)))->implode('');
    }
}
