<?php

namespace Tests\Feature\Model;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RelasiTest extends TestCase
{
    use RefreshDatabase;

    private function pelanggan(): User
    {
        return User::create([
            'name' => 'Pelanggan Uji',
            'email' => 'pelanggan@uji.test',
            'password' => 'password',
            'role' => User::ROLE_USER,
            'status' => User::STATUS_AKTIF,
        ]);
    }

    private function penyedia(): User
    {
        $u = User::create([
            'name' => 'Penyedia Uji',
            'email' => 'penyedia@uji.test',
            'password' => 'password',
            'role' => User::ROLE_USER,
            'status' => User::STATUS_AKTIF,
        ]);

        ProviderProfile::create([
            'user_id' => $u->id,
            'display_name' => 'Penyedia Uji',
            'verification_status' => ProviderProfile::STATUS_DISETUJUI,
        ]);

        return $u->fresh();
    }

    private function buatOrder(User $c, User $p, array $ubah = []): Order
    {
        return Order::create(array_merge([
            'code' => 'T'.str_pad((string) random_int(1, 9999), 3, '0', STR_PAD_LEFT),
            'customer_id' => $c->id,
            'provider_id' => $p->id,
            'snapshot' => ['title' => 'Potong podcast', 'price' => 850000],
            'price' => 850000,
            'status' => Order::MENUNGGU_PEMBAYARAN,
        ], $ubah));
    }

    public function test_user_punya_profil_penyedia_dan_bisa_jual_setelah_disetujui(): void
    {
        $p = $this->penyedia();

        $this->assertNotNull($p->providerProfile);
        $this->assertTrue($p->bisaJual());
    }

    public function test_user_tanpa_profil_tidak_bisa_jual(): void
    {
        $c = $this->pelanggan();

        $this->assertNull($c->providerProfile);
        $this->assertFalse($c->bisaJual());
    }

    public function test_kategori_punya_induk_dan_anak(): void
    {
        $induk = Category::create(['name' => 'Animasi', 'slug' => 'animasi', 'sort' => 1]);
        Category::create(['name' => 'Motion', 'slug' => 'motion', 'parent_id' => $induk->id]);

        $this->assertCount(1, $induk->children);
        $this->assertTrue($induk->isInduk());
        $this->assertFalse($induk->children->first()->isInduk());
        $this->assertSame($induk->id, $induk->children->first()->parent->id);
    }

    public function test_order_punya_pelanggan_penyedia_dan_snapshot_utuh(): void
    {
        $c = $this->pelanggan();
        $p = $this->penyedia();
        $o = $this->buatOrder($c, $p);

        $this->assertSame($c->id, $o->customer->id);
        $this->assertSame($p->id, $o->provider->id);
        $this->assertSame('Potong podcast', $o->snapshot['title']);
        $this->assertSame('850000.00', $o->price);
    }

    public function test_hapus_layanan_tidak_menghapus_order_karena_snapshot(): void
    {
        $c = $this->pelanggan();
        $p = $this->penyedia();
        $kategori = Category::create(['name' => 'Editing', 'slug' => 'editing']);
        $layanan = Service::create([
            'provider_id' => $p->id,
            'category_id' => $kategori->id,
            'title' => 'Potong podcast',
            'slug' => 'potong-podcast',
            'description' => 'Lima klip pendek.',
            'price_from' => 400000,
            'status' => Service::STATUS_AKTIF,
        ]);
        $o = $this->buatOrder($c, $p, ['service_id' => $layanan->id]);

        $layanan->forceDelete();

        $o = $o->fresh();
        $this->assertNull($o->service_id);
        $this->assertSame('Potong podcast', $o->snapshot['title']);
    }

    public function test_percakapan_unik_per_pasangan(): void
    {
        $c = $this->pelanggan();
        $p = $this->penyedia();

        Conversation::create(['code' => 'C1', 'customer_id' => $c->id, 'provider_id' => $p->id]);

        $this->expectException(QueryException::class);
        Conversation::create(['code' => 'C2', 'customer_id' => $c->id, 'provider_id' => $p->id]);
    }

    public function test_scope_aktif_dan_terlambat(): void
    {
        $c = $this->pelanggan();
        $p = $this->penyedia();

        $this->buatOrder($c, $p, ['code' => 'A1', 'status' => Order::DIKERJAKAN, 'deadline_at' => now()->subDay()]);
        $this->buatOrder($c, $p, ['code' => 'A2', 'status' => Order::SELESAI, 'deadline_at' => now()->subDay()]);
        $this->buatOrder($c, $p, ['code' => 'A3', 'status' => Order::DIKERJAKAN, 'deadline_at' => now()->addDays(3)]);

        $this->assertCount(2, Order::aktif()->get());
        $this->assertCount(1, Order::terlambat()->get());
        $this->assertSame('A1', Order::terlambat()->first()->code);
    }

    public function test_penawaran_berlaku_menyaring_kedaluwarsa(): void
    {
        $c = $this->pelanggan();
        $p = $this->penyedia();
        $cv = Conversation::create(['code' => 'C9', 'customer_id' => $c->id, 'provider_id' => $p->id]);

        Offer::create([
            'code' => 'OF-1', 'conversation_id' => $cv->id, 'created_by' => $p->id,
            'price' => 850000, 'delivery_days' => 4,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(5),
        ]);
        Offer::create([
            'code' => 'OF-2', 'conversation_id' => $cv->id, 'created_by' => $p->id,
            'price' => 900000, 'delivery_days' => 4,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->subDay(),
        ]);

        $this->assertCount(1, Offer::berlaku()->get());
        $this->assertSame('OF-1', Offer::berlaku()->first()->code);
    }

    public function test_rekening_disamarkan(): void
    {
        $p = $this->penyedia();
        $p->providerProfile->update(['bank_name' => 'BCA', 'bank_account' => '1234567890']);

        $this->assertSame('••••••7890', $p->providerProfile->fresh()->bank_account_masked);
    }

    public function test_inisial_nama(): void
    {
        $u = $this->pelanggan();
        $u->update(['name' => 'Budi Santoso']);

        $this->assertSame('BS', $u->fresh()->inisial);
    }
}
