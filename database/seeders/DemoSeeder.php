<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Dispute;
use App\Models\DisputeDecision;
use App\Models\Message;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\Payment;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Data DEMO untuk pengembangan lokal. JANGAN dijalankan di produksi.
 *
 * Isinya akun contoh @contoh.id, layanan, portofolio, order, penawaran,
 * pesan, pembayaran, dan sengketa palsu. Semua sandi akun contoh adalah
 * "password".
 *
 * Jalankan: php artisan db:seed --class=DemoSeeder
 *
 * Idempoten: memakai updateOrCreate berdasarkan kunci alami (email, slug, kode).
 * Menjalankan dua kali tidak menggandakan apa pun.
 */
class DemoSeeder extends Seeder
{
    private const PASSWORD = 'password';

    public function run(): void
    {
        $this->akun();
        $this->kategori();
        $this->layanan();
        $this->percakapan();
        $this->order();
        $this->sengketa();
    }

    private function akun(): void
    {
        $hash = Hash::make(self::PASSWORD);

        $daftar = [
            ['u-0', 'Sari Pemilik', 'sari@marketplaceshortvideo.id', User::ROLE_SUPER_ADMIN, User::STATUS_AKTIF, 400],
            ['u-1', 'Rani Puspita', 'rani@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 120],
            ['u-2', 'Dimas Admin', 'dimas@marketplaceshortvideo.id', User::ROLE_ADMIN, User::STATUS_AKTIF, 300],
            ['u-3', 'Budi Santoso', 'budi@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 210],
            ['u-4', 'Sinta Ayu', 'sinta@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 260],
            ['u-5', 'Yoga Pratama', 'yoga@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 14],
            ['u-6', 'Ayu Lestari', 'ayu@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 4],
            ['u-7', 'Fajar Nugroho', 'fajar@contoh.id', User::ROLE_USER, User::STATUS_AKTIF, 2],
            ['u-8', 'Hendra Wijaya', 'hendra@contoh.id', User::ROLE_USER, User::STATUS_DITANGGUHKAN, 180],
            ['u-9', 'Nadia Rahma', 'nadia@contoh.id', User::ROLE_USER, User::STATUS_TERTUNDA, 1],
        ];

        foreach ($daftar as [$kode, $nama, $email, $peran, $status, $hari]) {
            // Akun yang punya profil jasa adalah pembuat jasa; sisanya pelanggan.
            // Ditentukan dari kode, bukan dari isi tabel, supaya seeder tetap
            // idempoten tanpa membaca ulang hasilnya sendiri.
            $tipe = in_array($kode, ['u-3', 'u-4', 'u-5', 'u-6', 'u-7'], true)
                ? User::TIPE_PROVIDER
                : User::TIPE_CUSTOMER;

            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $nama,
                    'password' => $kode === 'u-9' ? null : $hash,
                    'role' => $peran,
                    'account_type' => $tipe,
                    'status' => $status,
                    'email_verified_at' => now()->subDays($hari),
                    'created_at' => now()->subDays($hari),
                    'updated_at' => now()->subDays($hari),
                ],
            );
        }

        $profil = [
            ['u-3', 'Budi Edit', 'budi-edit', 'Editor video pendek sejak 2019. Fokus pada potongan podcast, klip produk, dan iklan TikTok yang berhenti di detik pertama.', ['Premiere Pro', 'After Effects', 'CapCut', 'Subtitle'], 'Surabaya', 'disetujui', 4.80, 27, 34, 0, 'BCA', '1234564821'],
            ['u-4', 'Sinta Motion', 'sinta-motion', 'Animator 2D dan motion graphics. Logo reveal, explainer 30 detik, dan transisi bersih.', ['After Effects', 'Illustrator', 'Motion Graphics'], 'Bandung', 'disetujui', 4.90, 41, 46, 1, 'Mandiri', '9876547710'],
            ['u-5', 'Yoga Cuts', 'yoga-cuts', 'Klip podcast jadi potongan vertikal yang enak ditonton tanpa subtitle berlebih.', ['Premiere Pro', 'CapCut', 'Subtitle'], 'Yogyakarta', 'disetujui', 0, 0, 0, 0, 'BRI', '1122332290'],
            ['u-6', 'Ayu Visual', 'ayu-visual', 'UGC untuk brand skincare dan F&B. Bisa bikin hook 3 detik yang menahan jempol.', ['UGC', 'CapCut', 'Scripting'], 'Jakarta', 'menunggu', 0, 0, 0, 0, 'BCA', '5566771188'],
            ['u-7', 'Fajar Frame', 'fajar-frame', 'Undangan pernikahan video, sinematik, dengan teks yang bisa disesuaikan.', ['Premiere Pro', 'After Effects'], 'Semarang', 'menunggu', 0, 0, 0, 0, 'BNI', '2233443344'],
            ['u-8', 'Hendra Pro', 'hendra-pro', 'Video promosi cepat, harga bersaing.', ['CapCut'], 'Medan', 'disetujui', 3.10, 9, 11, 3, 'BCA', '8899009901'],
        ];

        $petaEmail = [
            'u-3' => 'budi@contoh.id',
            'u-4' => 'sinta@contoh.id',
            'u-5' => 'yoga@contoh.id',
            'u-6' => 'ayu@contoh.id',
            'u-7' => 'fajar@contoh.id',
            'u-8' => 'hendra@contoh.id',
        ];

        $adminId = User::where('role', User::ROLE_ADMIN)->value('id');

        foreach ($profil as [$kode, $tampil, $username, $bio, $skill, $kota, $verif, $rating, $ulasan, $selesai, $kalah, $bank, $rekening]) {
            $u = User::where('email', $petaEmail[$kode])->first();
            if (! $u) {
                continue;
            }

            ProviderProfile::updateOrCreate(
                ['user_id' => $u->id],
                [
                    'username' => $username,
                    'display_name' => $tampil,
                    'bio' => $bio,
                    'skills' => $skill,
                    'city' => $kota,
                    'verification_status' => $verif,
                    'verified_at' => $verif === 'disetujui' ? now()->subDays(30) : null,
                    'verified_by' => $verif === 'disetujui' ? $adminId : null,
                    'rating_avg' => $rating,
                    'review_count' => $ulasan,
                    'orders_done' => $selesai,
                    'disputes_lost' => $kalah,
                    'bank_name' => $bank,
                    'bank_account' => $rekening,
                    'bank_holder' => $u->name,
                ],
            );
        }
    }

    private function kategori(): void
    {
        $induk = [
            ['Iklan & Promosi', 'iklan-promosi', 'Megaphone', 1],
            ['Animasi', 'animasi', 'Sparkles', 2],
            ['Konten Sosial', 'konten-sosial', 'Smartphone', 3],
            ['Editing', 'editing', 'Scissors', 4],
            ['Undangan', 'undangan', 'Mail', 5],
        ];

        $idInduk = [];
        foreach ($induk as [$nama, $slug, $ikon, $urut]) {
            $c = Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $nama, 'icon' => $ikon, 'sort' => $urut, 'parent_id' => null, 'is_active' => true],
            );
            $idInduk[$slug] = $c->id;
        }

        $anak = [
            ['iklan-promosi', 'Iklan TikTok', 'iklan-tiktok', 1],
            ['iklan-promosi', 'Video Produk', 'video-produk', 2],
            ['iklan-promosi', 'Testimoni', 'testimoni', 3],
            ['animasi', 'Animasi Logo', 'animasi-logo', 1],
            ['animasi', 'Animasi 2D', 'animasi-2d', 2],
            ['konten-sosial', 'UGC', 'ugc', 1],
            ['konten-sosial', 'Reels & Shorts', 'reels-shorts', 2],
            ['editing', 'Potong Podcast', 'potong-podcast', 1],
            ['editing', 'Subtitle & Caption', 'subtitle-caption', 2],
            ['undangan', 'Undangan Pernikahan', 'undangan-pernikahan', 1],
        ];

        foreach ($anak as [$slugInduk, $nama, $slug, $urut]) {
            Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $nama, 'sort' => $urut, 'parent_id' => $idInduk[$slugInduk], 'is_active' => true],
            );
        }
    }

    private function layanan(): void
    {
        $budi = User::where('email', 'budi@contoh.id')->first();
        $sinta = User::where('email', 'sinta@contoh.id')->first();
        $yoga = User::where('email', 'yoga@contoh.id')->first();
        if (! $budi || ! $sinta) {
            return;
        }

        $daftar = [
            [$budi->id, 'potong-podcast', 'Potong podcast jadi 5 klip vertikal', 'potong-podcast-5-klip', 'Lima klip 30-45 detik dari satu sesi podcast. Hook di detik pertama, subtitle rapi, tanpa watermark.', 850000, 4, 2, ['5 klip 9:16', 'Subtitle Indonesia', 'Tanpa watermark', 'Berkas akhir MP4'], 412, 60, 'long'],
            [$budi->id, 'iklan-tiktok', 'Iklan TikTok 30 detik untuk produk', 'iklan-tiktok-30-detik', 'Video iklan 30 detik dengan struktur hook, masalah, solusi, ajakan. Cocok untuk produk yang baru diluncurkan.', 1200000, 5, 2, ['Video 30 detik', 'Subtitle', '2 versi hook', 'Berkas akhir MP4'], 688, 45, 'short'],
            [$sinta->id, 'animasi-logo', 'Animasi logo 5 detik', 'animasi-logo-5-detik', 'Logo reveal halus dengan transisi bersih. Satu kali revisi arah gerak, satu kali revisi warna.', 450000, 3, 2, ['Video 5 detik', 'Latar transparan (ProRes)', 'MP4'], 231, 90, 'short'],
            [$sinta->id, 'animasi-2d', 'Animasi explainer 30 detik', 'animasi-explainer-30-detik', 'Animasi 2D untuk menjelaskan produk dalam 30 detik. Naskah dari Anda, storyboard dari saya.', 2500000, 7, 3, ['Video 30 detik', 'Storyboard', 'Subtitle', 'Berkas akhir MP4'], 155, 120, 'keduanya'],
        ];

        if ($yoga) {
            $daftar[] = [$yoga->id, 'reels-shorts', 'Reels 15 detik dari rekaman mentah', 'reels-15-detik', 'Potongan 15 detik untuk Reels dan Shorts. Cocok untuk konten harian yang cepat tayang.', 400000, 2, 1, ['Video 15 detik', 'Subtitle', 'Musik bebas royalti'], 96, 12, 'short'];
        }

        foreach ($daftar as [$providerId, $slugKategori, $judul, $slug, $deskripsi, $harga, $hari, $revisi, $includes, $views, $umur, $format]) {
            Service::updateOrCreate(
                ['slug' => $slug],
                [
                    'provider_id' => $providerId,
                    'category_id' => Category::where('slug', $slugKategori)->value('id'),
                    'format' => $format,
                    'title' => $judul,
                    'description' => $deskripsi,
                    'price_from' => $harga,
                    'currency' => 'IDR',
                    'delivery_days' => $hari,
                    'revisions' => $revisi,
                    'includes' => $includes,
                    'status' => Service::STATUS_AKTIF,
                    'views' => $views,
                    'created_at' => now()->subDays($umur),
                    'updated_at' => now()->subDays($umur),
                ],
            );
        }

        // Setiap editor yang tampil di katalog butuh minimal satu karya:
        // dinding portofolio kosong membuat halaman profil tidak meyakinkan.
        $portofolio = [
            [$budi->id, 'Potong Podcast - 5 klip', 'https://contoh.id/portfolio/podcast-5', 'potong-podcast', 'long', 480, 1],
            [$budi->id, 'Iklan TikTok - produk skincare', 'https://contoh.id/portfolio/tiktok-skincare', 'iklan-tiktok', 'short', 30, 2],
            [$budi->id, 'Testimoni pelanggan - 30 detik', 'https://contoh.id/portfolio/testimoni', 'testimoni', 'short', 30, 3],
        ];

        if ($sinta) {
            $portofolio[] = [$sinta->id, 'Logo reveal - kopi lokal', 'https://contoh.id/portfolio/logo-kopi', 'animasi-logo', 'short', 5, 1];
            $portofolio[] = [$sinta->id, 'Explainer - aplikasi kasir', 'https://contoh.id/portfolio/explainer-kasir', 'animasi-2d', 'long', 32, 2];
        }

        if ($yoga) {
            $portofolio[] = [$yoga->id, 'Reels - behind the scene', 'https://contoh.id/portfolio/reels-bts', 'reels-shorts', 'short', 15, 1];
        }

        $hendra = User::where('email', 'hendra@contoh.id')->first();
        if ($hendra) {
            $portofolio[] = [$hendra->id, 'Video promosi - toko bangunan', 'https://contoh.id/portfolio/promo-toko', 'video-produk', 'short', 45, 1];
        }

        foreach ($portofolio as [$providerId, $judul, $url, $slugKat, $format, $durasi, $urut]) {
            PortfolioItem::updateOrCreate(
                ['provider_id' => $providerId, 'title' => $judul],
                [
                    'video_url' => $url,
                    'video_source' => PortfolioItem::SUMBER_TAUTAN,
                    'category_id' => Category::where('slug', $slugKat)->value('id'),
                    'format' => $format,
                    'duration_seconds' => $durasi,
                    'description' => 'Contoh hasil kerja.',
                    'sort' => $urut,
                ],
            );
        }
    }

    private function percakapan(): void
    {
        $peta = [
            ['C1', 'rani@contoh.id', 'budi@contoh.id', 'aktif'],
            ['C2', 'rani@contoh.id', 'sinta@contoh.id', 'aktif'],
            ['C3', 'rani@contoh.id', 'yoga@contoh.id', 'aktif'],
            ['C4', 'rani@contoh.id', 'hendra@contoh.id', 'ditutup'],
            ['C5', 'nadia@contoh.id', 'budi@contoh.id', 'aktif'],
        ];

        foreach ($peta as [$kode, $emailC, $emailP, $status]) {
            $c = User::where('email', $emailC)->first();
            $p = User::where('email', $emailP)->first();
            if (! $c || ! $p) {
                continue;
            }

            $cv = Conversation::updateOrCreate(
                ['code' => $kode],
                [
                    'customer_id' => $c->id,
                    'provider_id' => $p->id,
                    'status' => $status,
                    'last_message_at' => now()->subHours(3),
                ],
            );

            $this->pesan($cv, $c, $p);
            $this->penawaran($cv, $p);
        }
    }

    private function pesan(Conversation $cv, User $c, User $p): void
    {
        if ($cv->messages()->exists()) {
            return;
        }

        Message::create([
            'conversation_id' => $cv->id,
            'sender_id' => null,
            'type' => Message::TIPE_SISTEM,
            'body' => 'Percakapan dibuka. Semua pesan dan penawaran di sini disimpan sebagai bukti.',
            'created_at' => now()->subDays(6),
        ]);

        Message::create([
            'conversation_id' => $cv->id,
            'sender_id' => $c->id,
            'type' => Message::TIPE_BRIEF,
            'body' => 'Brief awal',
            'payload' => [
                'ringkas' => 'Lima klip vertikal dari satu sesi podcast 90 menit.',
                'referensi' => 'Gaya potongan cepat, subtitle di tengah bawah.',
                'tenggat' => now()->addDays(6)->toDateString(),
            ],
            'created_at' => now()->subDays(6)->addMinutes(4),
        ]);

        Message::create([
            'conversation_id' => $cv->id,
            'sender_id' => $p->id,
            'type' => Message::TIPE_TEKS,
            'body' => 'Bisa. Saya kirim penawaran dengan lingkup yang jelas supaya tidak ada kejutan di tengah jalan.',
            'created_at' => now()->subDays(6)->addMinutes(20),
        ]);

        Message::create([
            'conversation_id' => $cv->id,
            'sender_id' => $c->id,
            'type' => Message::TIPE_TEKS,
            'body' => 'Siap, ditunggu.',
            'created_at' => now()->subHours(3),
        ]);
    }

    private function penawaran(Conversation $cv, User $p): void
    {
        if ($cv->offers()->exists()) {
            return;
        }

        $layanan = Service::where('provider_id', $p->id)->first();

        Offer::create([
            'code' => 'OF-'.$cv->id,
            'conversation_id' => $cv->id,
            'service_id' => $layanan?->id,
            'created_by' => $p->id,
            'brief' => ['ringkas' => 'Lima klip vertikal, subtitle Indonesia.'],
            'price' => $layanan?->price_from ?? 850000,
            'delivery_days' => $layanan?->delivery_days ?? 4,
            'revisions' => 2,
            'revision_days' => 1,
            'includes' => ['5 klip 9:16', 'Subtitle Indonesia', 'Berkas akhir MP4'],
            'note' => 'Harga sudah termasuk subtitle dan dua revisi.',
            'status' => Offer::TERKIRIM,
            'expires_at' => now()->addDays(7),
            'created_at' => now()->subDays(6)->addMinutes(25),
        ]);
    }

    private function order(): void
    {
        $baris = [
            ['A7K2', 'rani@contoh.id', 'budi@contoh.id', 'C1', 'Potong podcast jadi 5 klip vertikal', 850000, 0, Order::MENUNGGU_PEMBAYARAN, null, 1],
            ['B3M9', 'rani@contoh.id', 'sinta@contoh.id', 'C2', 'Animasi logo 5 detik', 450000, 0, Order::MENUNGGU_KONFIRMASI, null, 5],
            ['C8P4', 'rani@contoh.id', 'budi@contoh.id', 'C1', 'Iklan TikTok 30 detik untuk produk', 1200000, 1200000, Order::DIKERJAKAN, -2, 9],
            ['D1Q7', 'rani@contoh.id', 'yoga@contoh.id', 'C3', 'Reels 15 detik dari rekaman mentah', 400000, 400000, Order::MENUNGGU_TINJAUAN, 1, 7],
            ['E5R3', 'rani@contoh.id', 'budi@contoh.id', 'C1', 'Potong podcast jadi 5 klip vertikal', 650000, 650000, Order::REVISI, 2, 12],
            ['F2T8', 'rani@contoh.id', 'sinta@contoh.id', 'C2', 'Animasi explainer 30 detik', 2500000, 2500000, Order::SELESAI, -6, 30],
            ['G9U1', 'rani@contoh.id', 'hendra@contoh.id', 'C4', 'Video promosi cepat', 300000, 0, Order::DIBATALKAN, null, 40],
            ['H4V6', 'nadia@contoh.id', 'budi@contoh.id', 'C5', 'Potong podcast jadi 5 klip vertikal', 900000, 900000, Order::DIKERJAKAN, 4, 3],
        ];

        foreach ($baris as [$kode, $emailC, $emailP, $kodeCv, $judul, $harga, $dibayar, $status, $tenggatHari, $umur]) {
            $c = User::where('email', $emailC)->first();
            $p = User::where('email', $emailP)->first();
            if (! $c || ! $p) {
                continue;
            }

            $cv = Conversation::where('code', $kodeCv)->first();
            $layanan = Service::where('provider_id', $p->id)->first();

            // Satu order = satu penawaran. orders.offer_id unik, jadi tiap order
            // butuh penawarannya sendiri walau percakapannya sama.
            $tawaran = Offer::updateOrCreate(
                ['code' => 'OF-'.$kode],
                [
                    'conversation_id' => $cv?->id,
                    'service_id' => $layanan?->id,
                    'created_by' => $p->id,
                    'brief' => ['ringkas' => $judul],
                    'price' => $harga,
                    'delivery_days' => 4,
                    'revisions' => 2,
                    'revision_days' => 1,
                    'includes' => ['Berkas akhir MP4'],
                    'status' => Offer::DITERIMA,
                    'expires_at' => now()->subDays($umur)->addDays(7),
                    'created_at' => now()->subDays($umur)->subHours(2),
                ],
            );

            $o = Order::updateOrCreate(
                ['code' => $kode],
                [
                    'customer_id' => $c->id,
                    'provider_id' => $p->id,
                    'service_id' => $layanan?->id,
                    'offer_id' => $tawaran->id,
                    'conversation_id' => $cv?->id,
                    'snapshot' => [
                        'title' => $judul,
                        'price' => $harga,
                        'deliveryDays' => 4,
                        'revisions' => 2,
                        'includes' => ['Berkas akhir MP4'],
                        'note' => '',
                    ],
                    'price' => $harga,
                    'amount_paid' => $dibayar,
                    'status' => $status,
                    'deadline_at' => $tenggatHari === null ? null : now()->addDays($tenggatHari),
                    'revision_limit' => 2,
                    'revision_used' => $status === Order::REVISI ? 1 : 0,
                    'completed_at' => $status === Order::SELESAI ? now()->subDays(6) : null,
                    'created_at' => now()->subDays($umur),
                    'updated_at' => now()->subDays($umur),
                ],
            );

            if ($o->events()->doesntExist()) {
                OrderEvent::create([
                    'order_id' => $o->id,
                    'from_status' => null,
                    'to_status' => Order::MENUNGGU_PEMBAYARAN,
                    'actor_id' => $c->id,
                    'note' => 'Order dibuat dari penawaran yang diterima.',
                    'created_at' => $o->created_at,
                ]);

                if ($dibayar > 0) {
                    OrderEvent::create([
                        'order_id' => $o->id,
                        'from_status' => Order::MENUNGGU_PEMBAYARAN,
                        'to_status' => Order::MENUNGGU_KONFIRMASI,
                        'actor_id' => $c->id,
                        'note' => 'Bukti transfer diunggah.',
                        'created_at' => $o->created_at->copy()->addHours(6),
                    ]);
                    OrderEvent::create([
                        'order_id' => $o->id,
                        'from_status' => Order::MENUNGGU_KONFIRMASI,
                        'to_status' => Order::DIKERJAKAN,
                        'actor_id' => $p->id,
                        'note' => 'Pembayaran dikonfirmasi. Tenggat mulai berjalan.',
                        'created_at' => $o->created_at->copy()->addHours(20),
                    ]);
                }
            }

            if ($dibayar > 0 && $o->payments()->doesntExist()) {
                Payment::create([
                    'order_id' => $o->id,
                    'method' => 'transfer',
                    'amount' => $dibayar,
                    'sender_name' => $c->name,
                    'sender_bank' => 'BCA',
                    'confirmed_at' => $o->created_at->copy()->addHours(20),
                    'confirmed_by' => $p->id,
                ]);
            }
        }
    }

    private function sengketa(): void
    {
        $s1 = Order::where('code', 'C8P4')->first();
        $s2 = Order::where('code', 'G9U1')->first();
        $rani = User::where('email', 'rani@contoh.id')->first();
        $admin = User::where('role', User::ROLE_ADMIN)->first();
        if (! $s1 || ! $s2 || ! $rani || ! $admin) {
            return;
        }

        Dispute::updateOrCreate(
            ['code' => 'S1'],
            [
                'order_id' => $s1->id,
                'opened_by' => $rani->id,
                'category' => 'pekerjaan_berhenti',
                'body' => 'Sudah lewat dua hari dari tenggat dan tidak ada kabar sejak pembayaran dikonfirmasi. Saya minta kejelasan atau pengembalian dana.',
                'status' => Dispute::TERBUKA,
                'opened_at' => now()->subDay(),
            ],
        );

        $d2 = Dispute::updateOrCreate(
            ['code' => 'S2'],
            [
                'order_id' => $s2->id,
                'opened_by' => $rani->id,
                'category' => 'pembuat_jasa_hilang',
                'body' => 'Order sudah dibatalkan tapi penyedia tidak pernah membalas sama sekali.',
                'status' => Dispute::DITUTUP,
                'opened_at' => now()->subDays(39),
                'closed_at' => now()->subDays(35),
            ],
        );

        if ($d2->decisions()->doesntExist()) {
            DisputeDecision::create([
                'dispute_id' => $d2->id,
                'decision' => DisputeDecision::DIMENANGKAN_CUSTOMER,
                'decided_by' => $admin->id,
                'note' => 'Penyedia tidak merespons dalam 3x24 jam dan tidak ada bukti pekerjaan dikirim. Order dibatalkan, akun ditangguhkan sementara.',
                'is_final' => true,
                'created_at' => now()->subDays(35),
            ]);
        }

        // Nilai platform. Hanya yang benar-benar dibaca kode — nilai yang tidak
        // pernah dibaca siapa pun hanya mengisi tabel dan menipu admin yang
        // mengira mengubahnya berpengaruh.
        $pengaturan = [
            ['key' => 'penawaran_berlaku_hari', 'value' => '7', 'type' => 'integer', 'label' => 'Penawaran berlaku (hari)'],
            ['key' => 'revisi_bawaan', 'value' => '1', 'type' => 'integer', 'label' => 'Batas revisi bawaan'],
            ['key' => 'tinjauan_terlantar_hari', 'value' => '14', 'type' => 'integer', 'label' => 'Tinjauan terlantar auto-selesai (hari)'],
            ['key' => 'sengketa_setelah_selesai_hari', 'value' => '7', 'type' => 'integer', 'label' => 'Jendela sengketa setelah selesai (hari)'],
            ['key' => 'eskalasi_pembayaran_jam', 'value' => '72', 'type' => 'integer', 'label' => 'Eskalasi pembayaran tanpa konfirmasi (jam)'],
            ['key' => 'kontak_dukungan', 'value' => 'halo@marketplaceshortvideo.id', 'type' => 'string', 'label' => 'Email dukungan'],
        ];

        foreach ($pengaturan as $p) {
            Setting::updateOrCreate(['key' => $p['key']], $p);
        }
    }
}
