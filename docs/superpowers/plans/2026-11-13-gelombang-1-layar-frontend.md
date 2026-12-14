# EVICOMP — Editing Video Composite — Rencana Kerja Gelombang 1 (Layar Frontend)

> **Untuk pekerja agentik:** SUB-SKILL WAJIB: gunakan
> `superpowers:subagent-driven-development` (disarankan) atau
> `superpowers:executing-plans` untuk menjalankan rencana ini tugas demi tugas.
> Langkah memakai kotak centang (`- [ ]`) untuk pelacakan.

**Tujuan:** Membangun seluruh layar marketplace short video di React dengan data
contoh berjenis — landing page, masuk/daftar, dasbor admin, dasbor customer,
dasbor pembuat jasa — tanpa satu pun endpoint backend, sehingga bentuk visual
dan alur bisa diperlihatkan dan dikoreksi sebelum API ditulis.

**Arsitektur:** Satu repo. `frontend/` berisi aplikasi Vite + React 19 +
TypeScript. Semua data datang dari lapisan `src/mocks/` yang meniru bentuk
respons API dan memberi jeda buatan, sehingga penggantian ke TanStack Query +
`fetch` di Gelombang 2 hanya mengganti modul data, bukan komponen. Rute
dipisah per peran dengan layout masing-masing.

**Tumpukan:** React 19, TypeScript 5, Vite 6, React Router 7, TanStack Query 5,
Tailwind CSS 4, React Hook Form + Zod, Vitest 2 + React Testing Library,
lucide-react untuk ikon, `@fontsource/inter` + `@fontsource/jetbrains-mono`.

**Rupa:** sistem visual TrustLine (`docs/superpowers/specs/trustline_design.md`,
diringkas di spec bagian 12.8) — frosted glass terang, neon smoked glass gelap,
kisi cetak biru, aksen yang membawa arti.

**Spec:** `docs/superpowers/specs/2026-11-13-marketplace-short-video-design.md`

## Batasan Global

- Bahasa antarmuka: **Indonesia**. Nama variabel dan tipe: **Inggris**.
- Nama kerja: **EVICOMP — Editing Video Composite**. Merek final belum ada; jangan
  mengarang nama merek di dalam kode selain string `appName` di satu berkas
  konfigurasi.
- **Rupa mengikuti `docs/superpowers/specs/trustline_design.md`** — lihat spec
  bagian 12.8. Frosted glass terang, neon smoked glass gelap, kisi cetak biru,
  Inter + JetBrains Mono lewat `@fontsource`. Mode terang **dan** gelap wajib
  ada sejak Tugas 1, dengan sakelar tema.
- Warna hanya lewat token di `src/styles/theme.css`. Tidak ada nilai
  heksadesimal di dalam komponen. Satu-satunya tempat heksadesimal boleh muncul
  adalah `theme.css`.
- Aksen membawa arti: cyan = terverifikasi/bukti, emerald = selesai/lunas,
  amber = terlambat/menunggu, purple = penawaran/uang. Warna status hanya lewat
  peta di `StatusBadge`.
- Setiap layar harus bisa dipakai di lebar 375 px tanpa gulir horizontal.
- Tidak ada `any` di TypeScript. `strict: true`.
- Tidak ada permintaan jaringan di Gelombang 1. Semua data dari `src/mocks/`.
- Tiga peran: `user`, `admin`, `super_admin` (lihat spec bagian 8). Peran
  tambahan "pembuat jasa" bukan peran, melainkan ada-tidaknya `providerProfile`
  pada user yang sama.
- Status order yang dipakai di data contoh harus sama persis dengan spec:
  `menunggu_pembayaran`, `menunggu_konfirmasi`, `dikerjakan`, `menunggu_tinjauan`,
  `revisi`, `selesai`, `dibatalkan`.
- Status penawaran: `terkirim`, `digantikan`, `diterima`, `ditolak`, `ditutup`,
  `kedaluwarsa`.
- Semua uang ditampilkan lewat satu fungsi `formatRupiah`, tidak ada
  penggabungan string `"Rp"` di komponen.
- Semua tanggal ditampilkan lewat satu fungsi `formatTanggal` (`id-ID`).
- Semua gerak dan denyut wajib berhenti saat `prefers-reduced-motion: reduce`.

## Fokus Tinjauan

Lima hal yang tidak akan tertangkap tes otomatis tapi paling mungkin menyakiti
orang yang memakai situs ini. Masing-masing punya tes di tugas yang memilikinya.

1. **Layar kosong.** Customer baru belum punya order, admin baru belum punya
   antrean, pembuat jasa belum punya layanan. Setiap daftar wajib punya keadaan
   kosong yang menjelaskan langkah berikutnya, bukan halaman putih.
2. **Angka yang membingungkan.** `Rp 0`, rating tanpa ulasan, dan "0 order
   selesai" harus tampil sebagai kalimat ("Belum ada ulasan"), bukan angka nol
   telanjang yang terbaca seperti kegagalan.
3. **Status yang tidak dikenal.** Kalau data berisi status di luar daftar, UI
   tidak boleh pecah atau menampilkan warna acak — harus jatuh ke lencana netral.
4. **Ponsel.** Tabel dasbor admin dan linimasa order harus berubah bentuk di
   layar sempit, bukan meluap.
5. **Formulir yang menolak tanpa alasan.** Kesalahan validasi harus muncul di
   bawah kolom yang salah, dalam bahasa Indonesia, dan fokus berpindah ke kolom
   pertama yang salah.

---

## Struktur Berkas

```
marketplace-short-video/
├─ frontend/
│  ├─ index.html
│  ├─ package.json  tsconfig.json  vite.config.ts  vitest.setup.ts
│  ├─ src/
│  │  ├─ main.tsx  App.tsx  router.tsx
│  │  ├─ styles/theme.css  styles/global.css
│  │  ├─ config/app.ts                  appName, versi, tautan luar
│  │  ├─ lib/format.ts                  formatRupiah, formatTanggal, formatRelatif
│  │  ├─ lib/cn.ts                      penggabung kelas
│  │  ├─ types/                         domain.ts, order.ts, offer.ts, user.ts
│  │  ├─ mocks/                         users.ts, services.ts, orders.ts,
│  │  │                                 conversations.ts, disputes.ts, index.ts
│  │  ├─ components/ui/                 Button, Card, Badge, Input, Select,
│  │  │                                 Textarea, Dialog, Tabs, Avatar,
│  │  │                                 EmptyState, Skeleton, StatusBadge
│  │  ├─ components/layout/             PublicHeader, PublicFooter, PublicLayout,
│  │  │                                 AppShell, Sidebar, Topbar
│  │  ├─ features/landing/              Hero, CategoryStrip, HowItWorks,
│  │  │                                 FeaturedServices, TrustSection,
│  │  │                                 ProviderCta, FinalCta
│  │  ├─ features/auth/                 LoginForm, RegisterForm, GoogleButton
│  │  ├─ features/admin/                OverviewCards, VerificationQueue,
│  │  │                                 DisputeList, CategoryTable
│  │  ├─ features/customer/             ActiveOrders, OfferInbox, OrderTimeline
│  │  └─ features/provider/             IncomingRequests, WorkQueue, EarningsCard
│  └─ src/**/__tests__/                 tes per unit
└─ docs/superpowers/specs|plans/
```

Alasan pemisahan: `features/` menyimpan hal yang berubah bersama (satu layar
atau satu blok layar), `components/ui/` menyimpan yang dipakai lintas layar.
`mocks/` adalah satu-satunya berkas yang disentuh saat backend masuk.

---

### Tugas 1: Kerangka proyek dan sistem desain

**Berkas:**
- Buat: `frontend/package.json`, `frontend/index.html`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/vitest.setup.ts`, `frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/src/styles/theme.css`, `frontend/src/styles/global.css`, `frontend/src/lib/cn.ts`, `frontend/src/config/app.ts`, `frontend/src/lib/__tests__/format.test.ts`, `frontend/src/lib/format.ts`
- Uji: `frontend/src/lib/__tests__/format.test.ts`

**Antarmuka:**
- Menghasilkan: `formatRupiah(nilai: number): string`, `formatTanggal(iso: string): string`, `formatRelatif(iso: string): string`, `cn(...kelas: Array<string | false | undefined>): string`, `appName: string`, `appVersion: string`

- [ ] **Langkah 1: Buat proyek Vite di `frontend/`**

Jalankan dari akar repo:

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend && npm install
```

- [ ] **Langkah 2: Pasang dependensi**

```bash
npm install react-router@7 @tanstack/react-query@5 react-hook-form zod @hookform/resolvers lucide-react clsx tailwind-merge
npm install -D tailwindcss @tailwindcss/vite vitest@2 @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

- [ ] **Langkah 3: Tulis tes format yang gagal**

```ts
// frontend/src/lib/__tests__/format.test.ts
import { describe, it, expect } from 'vitest'
import { formatRupiah, formatTanggal, formatRelatif } from '../format'

describe('formatRupiah', () => {
  it('memakai titik ribuan dan awalan Rp', () => {
    expect(formatRupiah(850000)).toBe('Rp 850.000')
  })
  it('menampilkan nol sebagai Rp 0', () => {
    expect(formatRupiah(0)).toBe('Rp 0')
  })
})

describe('formatTanggal', () => {
  it('memakai nama bulan Indonesia', () => {
    expect(formatTanggal('2026-11-13T09:00:00+07:00')).toContain('November')
  })
})

describe('formatRelatif', () => {
  it('menyebut hari yang lalu untuk 3 hari sebelumnya', () => {
    const tigaHariLalu = new Date(Date.now() - 3 * 86400000).toISOString()
    expect(formatRelatif(tigaHariLalu)).toBe('3 hari lalu')
  })
})
```

- [ ] **Langkah 4: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/lib/__tests__/format.test.ts`
Harapan: GAGAL — modul `../format` tidak ditemukan.

- [ ] **Langkah 5: Implementasikan `src/lib/format.ts`**

`formatRupiah` memakai `Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })`
lalu menempel awalan `Rp `. `formatTanggal` memakai `toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })`. `formatRelatif` menghitung selisih hari bulat dan mengembalikan `"N hari lalu"`, `"hari ini"` untuk 0, dan `"N hari lagi"` untuk negatif.

- [ ] **Langkah 6: Jalankan tes, pastikan lulus**

Jalankan: `npx vitest run src/lib/__tests__/format.test.ts`
Harapan: LULUS, 4 tes.

- [ ] **Langkah 7: Tulis token tema TrustLine (terang + gelap)**

`src/styles/theme.css` mendefinisikan variabel CSS untuk **kedua** mode, persis
nilai dari spec bagian 12.8:

```css
:root {
  --latar-dari: #F8FAFC;  --latar-ke: #FFFFFF;
  --kaca: rgba(255,255,255,0.72);
  --kaca-garis: rgba(255,255,255,0.85);
  --teks: #0F172A;
  --teks-kedua: #475569;
  --teks-samar: #94A3B8;
  --kisi: rgba(37,99,235,0.04);
  --utama: #2563EB;  --utama-terang: #3B82F6;
  --utama-pendar: rgba(37,99,235,0.4);
  --cyan: #06B6D4;  --cyan-terang: #22D3EE;
  --emerald: #10B981;  --emerald-terang: #34D399;
  --amber: #F59E0B;  --amber-terang: #FBBF24;
  --purple: #A855F7;  --purple-terang: #C084FC;
  --radius: 16px;  --jarak: 4px;
  --gerak: cubic-bezier(0.16, 1, 0.3, 1);
}

.dark {
  --latar-dari: #050B14;  --latar-ke: #0B132B;
  --kaca: rgba(13,20,36,0.65);
  --kaca-garis: rgba(255,255,255,0.08);
  --teks: #F8FAFC;
  --teks-kedua: #94A3B8;
  --teks-samar: #64748B;
  --kisi: rgba(34,211,238,0.05);
}
```

`src/styles/global.css` mengimpor `tailwindcss`, memetakan variabel ke `@theme`
Tailwind (`--color-latar`, `--color-kaca`, `--color-teks`, `--color-utama`,
`--color-cyan`, dst.), lalu mendefinisikan tiga kelas tata letak:

- `.kaca` — rumus frosted glass terang (blur 20px, saturate 180%, garis 1px
  `--kaca-garis`, tiga lapis bayangan dari spec 4.1).
- `.dark .kaca` — rumus smoked glass gelap (blur 24px, saturate 200%, pendar
  dalam cyan).
- `.kisi-latar` — latar bertitik cetak biru dari `--kisi` berukuran 32px.

`body` memakai `linear-gradient(180deg, var(--latar-dari), var(--latar-ke))`,
`var(--teks)`, dan `font-family: Inter, ...`. Kelas `.mono` memakai
`JetBrains Mono, ui-monospace, monospace`.

- [ ] **Langkah 8: Pasang font lewat @fontsource**

```bash
npm install @fontsource/inter @fontsource/jetbrains-mono
```

Impor di `src/styles/global.css` atau `main.tsx`: `@fontsource/inter/400.css`,
`/600.css`, `/700.css`, `/800.css`, dan `@fontsource/jetbrains-mono/400.css`,
`/500.css`.

- [ ] **Langkah 9: Sambungkan Tailwind, alias path, dan Vitest**

`vite.config.ts` memasang `@tailwindcss/vite` dan alias `@` → `./src`, plus blok
`test: { environment: 'jsdom', setupFiles: './vitest.setup.ts', globals: true }`.
`tsconfig.json` menambah `paths: { "@/*": ["./src/*"] }` dan `strict: true`.
`vitest.setup.ts` mengimpor `@testing-library/jest-dom/vitest`.

- [ ] **Langkah 10: Tulis `config/app.ts` dan `lib/cn.ts`**

`config/app.ts` mengekspor `appName = 'EVICOMP — Editing Video Composite'`,
`appVersion = '0.1.0'`, `supportEmail`. `lib/cn.ts` mengekspor `cn` yang
menggabungkan `clsx` dengan `twMerge`.

- [ ] **Langkah 11: Cegah kedipan tema di `index.html`**

Tambahkan skrip inline di `<head>`, sebelum bundel React:

```html
<script>
  (function () {
    var t = localStorage.getItem('tema');
    var gelap = t ? t === 'gelap'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (gelap) document.documentElement.classList.add('dark');
  })();
</script>
```

- [ ] **Langkah 12: Bersihkan `App.tsx` dan pastikan build jalan**

`App.tsx` sementara merender `<main className="kisi-latar min-h-screen p-8">
<h1 className="text-4xl font-extrabold">{appName}</h1></main>`.
Jalankan `npm run build` dan `npx vitest run`.
Harapan: build sukses, 4 tes lulus.

- [ ] **Langkah 13: Commit**

```bash
git init -b main
printf 'node_modules\ndist\n.DS_Store\n*.log\n' > .gitignore
git add -A && git commit -m "chore: kerangka frontend, token tema TrustLine, font, vitest"
```

---

### Tugas 2: Tipe domain dan data contoh

**Berkas:**
- Buat: `frontend/src/types/user.ts`, `types/service.ts`, `types/order.ts`, `types/offer.ts`, `types/dispute.ts`, `types/index.ts`
- Buat: `frontend/src/mocks/users.ts`, `mocks/services.ts`, `mocks/categories.ts`, `mocks/orders.ts`, `mocks/conversations.ts`, `mocks/disputes.ts`, `mocks/index.ts`
- Uji: `frontend/src/mocks/__tests__/mocks.test.ts`

**Antarmuka:**
- Menghasilkan: `Role`, `UserStatus`, `OrderStatus`, `OfferStatus`, `VerificationStatus` (union string), `User`, `ProviderProfile`, `Category`, `Service`, `PortfolioItem`, `Order`, `OrderEvent`, `Payment`, `Offer`, `Message`, `Conversation`, `Dispute`, `Review`
- Menghasilkan: `mockUsers`, `mockCategories`, `mockServices`, `mockOrders`, `mockConversations`, `mockDisputes`, `mockReviews`, `currentUser` (customer), `currentAdmin`, `currentProvider`

- [ ] **Langkah 1: Tulis tipe domain**

`types/user.ts`:

```ts
export type Role = 'user' | 'admin' | 'super_admin'
export type UserStatus = 'aktif' | 'tertunda' | 'ditangguhkan'
export type VerificationStatus = 'belum' | 'menunggu' | 'disetujui' | 'ditolak'

export interface ProviderProfile {
  displayName: string
  bio: string
  skills: string[]
  city: string
  verificationStatus: VerificationStatus
  ratingAvg: number | null
  reviewCount: number
  ordersDone: number
  disputesLost: number
  bankName: string
  bankAccountMasked: string
}

export interface User {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  avatarUrl: string | null
  hasPassword: boolean
  providerProfile: ProviderProfile | null
  createdAt: string
}
```

`types/order.ts` mendefinisikan `OrderStatus` dengan tujuh nilai spec, `Order`
(`id`, `code`, `customerId`, `providerId`, `serviceId`, `offerId`, `title`,
`price`, `amountPaid`, `status`, `deadlineAt`, `revisionUsed`, `revisionLimit`,
`createdAt`, `completedAt`), `OrderEvent`, `Payment`, `Delivery`.

`types/offer.ts` mendefinisikan `OfferStatus` enam nilai spec, `Offer`
(`id`, `code`, `conversationId`, `serviceId`, `price`, `deliveryDays`,
`revisions`, `revisionDays`, `includes`, `note`, `status`, `expiresAt`,
`createdAt`), `Message` (`id`, `conversationId`, `senderId`, `type`,
`body`, `payload`, `attachmentName`, `readAt`, `createdAt`), `Conversation`.

- [ ] **Langkah 2: Tulis tes data contoh yang gagal**

```ts
// frontend/src/mocks/__tests__/mocks.test.ts
import { describe, it, expect } from 'vitest'
import { mockOrders, mockServices, mockCategories, currentUser } from '../index'

describe('data contoh', () => {
  it('menyediakan minimal 6 order dengan status sah', () => {
    expect(mockOrders.length).toBeGreaterThanOrEqual(6)
    const sah = ['menunggu_pembayaran','menunggu_konfirmasi','dikerjakan','menunggu_tinjauan','revisi','selesai','dibatalkan']
    for (const o of mockOrders) expect(sah).toContain(o.status)
  })
  it('setiap layanan menunjuk kategori yang ada', () => {
    const ids = new Set(mockCategories.map(c => c.id))
    for (const s of mockServices) expect(ids.has(s.categoryId)).toBe(true)
  })
  it('kategori punya dua tingkat', () => {
    expect(mockCategories.some(c => c.parentId === null)).toBe(true)
    expect(mockCategories.some(c => c.parentId !== null)).toBe(true)
  })
  it('currentUser adalah customer tanpa profil penyedia', () => {
    expect(currentUser.role).toBe('user')
    expect(currentUser.providerProfile).toBeNull()
  })
})
```

- [ ] **Langkah 3: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/mocks/__tests__/mocks.test.ts`
Harapan: GAGAL — `../index` tidak ditemukan.

- [ ] **Langkah 4: Isi data contoh**

`mocks/categories.ts`: 5 induk (Iklan & Promosi, Animasi, Konten Sosial,
Editing, Undangan) dengan 2–3 anak masing-masing, `slug` bahasa Indonesia
bertanda hubung.

`mocks/services.ts`: 8 layanan, tersebar di kategori anak, `priceFrom` antara
75.000 dan 2.500.000, `deliveryDays` 1–7, `revisions` 1–3, `status` mayoritas
`aktif` dan satu `disembunyikan`.

`mocks/users.ts`: `currentUser` (customer, tanpa profil penyedia),
`currentAdmin` (`role: 'admin'`), `currentProvider` (`role: 'user'` dengan
`providerProfile.verificationStatus = 'disetujui'`), plus 6 user lain termasuk
satu `tertunda`, satu `ditangguhkan`, dan dua penyedia dengan
`verificationStatus: 'menunggu'` untuk antrean admin.

`mocks/orders.ts`: 8 order yang menutupi ketujuh status, dua di antaranya milik
`currentUser`. Sertakan `orderEvents` untuk dua order (satu lengkap sampai
`selesai`, satu berhenti di `dikerjakan`) dengan `actorId` dan `createdAt`
berurutan naik.

`mocks/conversations.ts`: 3 percakapan, satu memuat brief (`type: 'brief'`)
dan dua penawaran (satu `terkirim`, satu `digantikan`).

`mocks/disputes.ts`: 2 sengketa — satu `terbuka`, satu `ditutup` dengan
keputusan `dimenangkan_customer`.

- [ ] **Langkah 5: Jalankan tes, pastikan lulus**

Jalankan: `npx vitest run src/mocks/__tests__/mocks.test.ts`
Harapan: LULUS, 4 tes.

- [ ] **Langkah 6: Commit**

```bash
git add -A && git commit -m "feat: tipe domain dan data contoh untuk seluruh layar"
```

---

### Tugas 3: Komponen UI dasar

**Berkas:**
- Buat: `frontend/src/components/ui/Button.tsx`, `Card.tsx`, `Badge.tsx`, `StatusBadge.tsx`, `Input.tsx`, `Select.tsx`, `Textarea.tsx`, `Avatar.tsx`, `EmptyState.tsx`, `Skeleton.tsx`, `Dialog.tsx`, `Tabs.tsx`, `index.ts`
- Uji: `frontend/src/components/ui/__tests__/StatusBadge.test.tsx`, `__tests__/EmptyState.test.tsx`

**Antarmuka:**
- Menghasilkan: `Button({ variant?: 'utama'|'kedua'|'halus'|'bahaya', size?: 'sm'|'md', ... })`, `Card`, `Badge({ tone?: 'netral'|'berhasil'|'peringatan'|'bahaya'|'info' })`, `StatusBadge({ kind: 'order'|'offer'|'verifikasi'|'akun', value: string })`, `Input`, `Select`, `Textarea`, `Avatar({ src, name, size })`, `EmptyState({ judul, keterangan, aksi? })`, `Skeleton`, `Dialog({ open, onClose, judul, children })`, `Tabs`

- [ ] **Langkah 1: Tulis tes StatusBadge yang gagal**

```tsx
// frontend/src/components/ui/__tests__/StatusBadge.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '../StatusBadge'

describe('StatusBadge', () => {
  it('menerjemahkan status order ke label Indonesia', () => {
    render(<StatusBadge kind="order" value="menunggu_tinjauan" />)
    expect(screen.getByText('Menunggu tinjauan')).toBeInTheDocument()
  })
  it('jatuh ke label netral untuk status tak dikenal', () => {
    render(<StatusBadge kind="order" value="entah_apa" />)
    expect(screen.getByText('entah_apa')).toBeInTheDocument()
    expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', 'netral')
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/components/ui/__tests__/StatusBadge.test.tsx`
Harapan: GAGAL — modul tidak ditemukan.

- [ ] **Langkah 3: Implementasikan komponen dasar**

Semua memakai `cn` dan kelas `.kaca` dari `theme.css`, tanpa nilai heksadesimal.
`Button` varian `utama` memakai `--utama` dengan pendar `--utama-pendar` saat
hover dan terangkat `translateY(-2px)`. `Card` memakai `.kaca` dan terangkat
`translateY(-4px) scale(1.005)` selama 300 ms `var(--gerak)`.

`StatusBadge` menyimpan empat peta label→tone di dalam berkasnya, dengan warna
membawa arti sesuai spec 12.8:

| Tone | Aksen | Dipakai untuk |
|---|---|---|
| `netral` | `--teks-samar` | status tak dikenal, `dibatalkan`, `ditolak` |
| `info` | `--cyan` | `terkirim`, `menunggu`, `menunggu_konfirmasi` |
| `sukses` | `--emerald` | `selesai`, `disetujui`, `diterima`, `aktif` |
| `hati` | `--amber` | `dikerjakan`, `revisi`, `terlambat`, `tertunda` |
| `uang` | `--purple` | `menunggu_tinjauan`, `digantikan` |

Label Indonesia: `menunggu_pembayaran` → "Menunggu pembayaran",
`menunggu_konfirmasi` → "Menunggu konfirmasi", `dikerjakan` → "Dikerjakan",
`menunggu_tinjauan` → "Menunggu tinjauan", `revisi` → "Revisi",
`selesai` → "Selesai", `dibatalkan` → "Dibatalkan". Nilai tak dikenal dirender
apa adanya dengan `data-tone="netral"` pada elemen `data-testid="badge"`.

`EmptyState` merender judul, keterangan, dan aksi opsional di dalam bingkai
garis putus-putus. `Dialog` memakai `<dialog>` bawaan dengan penanganan Escape.
`Skeleton` memakai denyut yang berhenti saat `prefers-reduced-motion`.

- [ ] **Langkah 4: Tulis tes EmptyState yang gagal**

```tsx
// frontend/src/components/ui/__tests__/EmptyState.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EmptyState } from '../EmptyState'

describe('EmptyState', () => {
  it('menampilkan judul dan keterangan', () => {
    render(<EmptyState judul="Belum ada order" keterangan="Order pertama Anda akan muncul di sini." />)
    expect(screen.getByText('Belum ada order')).toBeInTheDocument()
    expect(screen.getByText('Order pertama Anda akan muncul di sini.')).toBeInTheDocument()
  })
  it('tidak merender wadah aksi bila tidak diberi aksi', () => {
    render(<EmptyState judul="Kosong" keterangan="-" />)
    expect(screen.queryByTestId('empty-aksi')).toBeNull()
  })
})
```

- [ ] **Langkah 5: Jalankan seluruh tes UI**

Jalankan: `npx vitest run src/components/ui`
Harapan: LULUS, 4 tes.

- [ ] **Langkah 6: Commit**

```bash
git add -A && git commit -m "feat: komponen UI dasar dengan lencana status tahan status tak dikenal"
```

---

### Tugas 4: Router, tata letak publik, dan halaman masuk/daftar

**Berkas:**
- Buat: `frontend/src/router.tsx`, `src/components/layout/PublicLayout.tsx`, `PublicHeader.tsx`, `PublicFooter.tsx`, `src/components/ui/ThemeToggle.tsx`, `src/lib/theme.ts`, `src/features/auth/LoginForm.tsx`, `RegisterForm.tsx`, `GoogleButton.tsx`, `src/pages/public/LoginPage.tsx`, `RegisterPage.tsx`, `src/pages/public/LandingPage.tsx` (placeholder dulu)
- Ubah: `src/main.tsx`, `src/App.tsx`
- Uji: `frontend/src/features/auth/__tests__/LoginForm.test.tsx`, `src/lib/__tests__/theme.test.ts`

**Antarmuka:**
- Menghasilkan: rute `/`, `/masuk`, `/daftar`; `LoginForm({ onSuccess?: (peran: Role) => void })`, `RegisterForm`, `ThemeToggle()`, `bacaTema(): 'terang' | 'gelap'`, `pasangTema(t: 'terang' | 'gelap'): void`, `useTheme()`
- Mengonsumsi: `Button`, `Input`, `Card` dari Tugas 3; `appName` dari Tugas 1

- [ ] **Langkah 1: Tulis tes tema yang gagal**

```ts
// frontend/src/lib/__tests__/theme.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { bacaTema, pasangTema } from '../theme'

describe('tema', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })
  it('menyimpan pilihan dan memasang kelas dark', () => {
    pasangTema('gelap')
    expect(localStorage.getItem('tema')).toBe('gelap')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
  it('melepas kelas dark saat kembali ke terang', () => {
    pasangTema('gelap'); pasangTema('terang')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
  it('membaca terang sebagai bawaan bila belum ada simpanan', () => {
    expect(bacaTema()).toBe('terang')
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/lib/__tests__/theme.test.ts`
Harapan: GAGAL — modul `../theme` tidak ditemukan.

- [ ] **Langkah 3: Implementasikan `lib/theme.ts` dan `ThemeToggle`**

`bacaTema` mengembalikan `localStorage.getItem('tema')` atau `'terang'`.
`pasangTema` menulis ke `localStorage` dan menambah/melepas kelas `dark` pada
`document.documentElement`. `useTheme` adalah hook kecil yang menyimpan state
dan memanggil `pasangTema`.

`ThemeToggle` adalah pil kaca berisi dua ikon (`Sun`, `Moon` dari
`lucide-react`) dengan kenop yang bergeser, `aria-label` "Ganti tema", dan
`aria-pressed` sesuai mode aktif. Gerak kenop 250 ms `var(--gerak)`, berhenti
saat `prefers-reduced-motion`.

- [ ] **Langkah 4: Jalankan tes, pastikan lulus**

Jalankan: `npx vitest run src/lib/__tests__/theme.test.ts`
Harapan: LULUS, 3 tes.

- [ ] **Langkah 5: Tulis tes formulir masuk yang gagal**

```tsx
// frontend/src/features/auth/__tests__/LoginForm.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '../LoginForm'

describe('LoginForm', () => {
  it('menampilkan kesalahan di bawah kolom email saat kosong', async () => {
    render(<LoginForm />)
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByText('Email wajib diisi')).toBeInTheDocument()
  })
  it('menolak email yang tidak berbentuk email', async () => {
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText('Email'), 'bukan-email')
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByText('Format email tidak sah')).toBeInTheDocument()
  })
  it('menyediakan tombol Masuk dengan Google', () => {
    render(<LoginForm />)
    expect(screen.getByRole('button', { name: /Masuk dengan Google/ })).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 6: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/auth/__tests__/LoginForm.test.tsx`
Harapan: GAGAL — modul tidak ditemukan.

- [ ] **Langkah 7: Implementasikan `LoginForm` dan `RegisterForm`**

React Hook Form + Zod. Skema masuk: `email` (wajib, email) dan `password`
(minimal 8). Pesan kesalahan bahasa Indonesia persis seperti tes. `LoginForm`
menampilkan `GoogleButton` di atas garis pemisah bertuliskan "atau". Karena
belum ada backend, `onSubmit` menunggu 400 ms lalu memanggil `onSuccess('user')`
— diberi komentar `// GELOMBANG 2: ganti dengan POST /api/v1/auth/login`.
`RegisterForm` menambah kolom `name`, `passwordConfirmation`, dan kotak centang
persetujuan; menolak bila kata sandi tidak sama.

Formulir masuk dan daftar duduk di dalam kartu `.kaca` di atas latar
`.kisi-latar` dengan satu pendar radial biru samar di belakangnya.

`GoogleButton` merender tombol dengan ikon `lucide-react` dan `aria-label`
"Masuk dengan Google", `disabled` dengan keterangan "Segera hadir" bila
`import.meta.env.VITE_GOOGLE_ENABLED !== 'true'`.

- [ ] **Langkah 8: Bangun bilah navigasi mengambang dan tata letak publik**

`PublicHeader`: kapsul pil `fixed top-6 left-1/2 -translate-x-1/2 z-50` berisi
lambang, tautan jangkar ("Jelajahi", "Cara kerja", "Kenapa di sini"), lalu
`ThemeToggle`, tautan "Masuk", dan tombol utama "Mulai". Di lebar < 768 px
tautan jangkar disembunyikan dan muncul tombol menu dengan `aria-expanded`;
laci menu turun di bawah kapsul.

`PublicLayout` memberi jarak atas 96 px agar kapsul tidak menutupi isi, plus
`.kisi-latar` di latar. `PublicFooter`: empat kolom tautan dan satu baris hak
cipta, permukaan kaca dengan garis atas tipis.

`router.tsx` memakai `createBrowserRouter` dengan `PublicLayout` sebagai induk
rute `/`, `/masuk`, `/daftar`. `main.tsx` memasang `QueryClientProvider` dan
`RouterProvider`.

- [ ] **Langkah 9: Jalankan tes dan build**

Jalankan: `npx vitest run src/features/auth src/lib && npm run build`
Harapan: 6 tes lulus, build sukses.

- [ ] **Langkah 10: Periksa di peramban pada 375 px, mode terang dan gelap**

Jalankan `npm run dev`, buka `/masuk` dan `/daftar` di lebar 375 px.
Harapan: tidak ada gulir horizontal, tombol Google terbaca, kesalahan muncul
di bawah kolom, sakelar tema bekerja tanpa memuat ulang, dan tidak ada kedipan
putih saat memuat halaman dalam mode gelap.

- [ ] **Langkah 11: Commit**

```bash
git add -A && git commit -m "feat: navigasi mengambang, sakelar tema, halaman masuk dan daftar"
```

---

### Tugas 5: Landing page — hero

**Berkas:**
- Buat: `frontend/src/features/landing/Hero.tsx`, `src/pages/public/LandingPage.tsx`
- Uji: `frontend/src/features/landing/__tests__/Hero.test.tsx`

**Antarmuka:**
- Menghasilkan: `Hero()` tanpa properti; `LandingPage()` yang menyusun Hero dulu
- Mengonsumsi: `Button`, `formatRupiah`, `mockServices`

- [ ] **Langkah 1: Tulis tes hero yang gagal**

```tsx
// frontend/src/features/landing/__tests__/Hero.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Hero } from '../Hero'

const renderHero = () => render(<MemoryRouter><Hero /></MemoryRouter>)

describe('Hero', () => {
  it('menyatakan janji utama dalam satu kalimat', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Temukan pembuat short video yang bisa dipercaya'
    )
  })
  it('menawarkan dua jalan keluar: cari jasa dan tawarkan jasa', () => {
    renderHero()
    expect(screen.getByRole('link', { name: 'Cari pembuat video' })).toHaveAttribute('href', '/kategori')
    expect(screen.getByRole('link', { name: 'Tawarkan jasa Anda' })).toHaveAttribute('href', '/daftar?peran=penyedia')
  })
  it('menyebut tiga angka kepercayaan', () => {
    renderHero()
    expect(screen.getByTestId('hero-stat')).toBeInTheDocument()
    expect(screen.getAllByTestId('hero-stat')).toHaveLength(3)
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/landing/__tests__/Hero.test.tsx`
Harapan: GAGAL — modul tidak ditemukan.

- [ ] **Langkah 3: Implementasikan `Hero`**

Susunan sesuai pola hero jaringan di spec 12.8: judul dan dua tombol di tengah,
dikelilingi empat modul bukti yang ditambatkan.

Teks yang dipakai, persis:

- Lencana kecil di atas judul: "Pasar jasa video pendek"
- `h1`: "Temukan pembuat short video yang bisa dipercaya"
- Paragraf: satu kalimat yang menyebut penawaran tertulis dan percakapan
  tersimpan, **tanpa** menjanjikan uang kembali.
- Tombol: "Cari pembuat video" → `/kategori`; "Tawarkan jasa Anda" →
  `/daftar?peran=penyedia`
- Tiga `hero-stat`: "Pembuat jasa terverifikasi", "Penawaran tertulis, bukan
  tebakan", "Percakapan tersimpan sebagai bukti"

Empat modul yang ditambatkan (posisi absolut di `xl`, turun jadi grid 2 kolom
di bawahnya):

| Posisi | Isi |
|---|---|
| kiri atas | perbandingan "Tanpa penawaran tertulis" vs "Dengan penawaran" |
| kanan atas | lencana "Penyedia terverifikasi" dengan cincin radar berdenyut |
| kiri bawah | kisi avatar customer (4 avatar dari `mockUsers`) |
| kanan bawah | hub pembuat jasa dengan roda gigi berdenyut dan label "Siap kerja" |

Di tengah, simpul pil bertuliskan "Penawaran" yang dihubungkan garis tipis
`--utama` ke keempat modul. Garis memudar di bawah `xl`. Semua denyut berhenti
saat `prefers-reduced-motion`.

Kartu penawaran contoh di sisi kanan memakai `formatRupiah` dari
`mockServices[0]` dan angka monospace untuk harganya.

- [ ] **Langkah 4: Jalankan tes, pastikan lulus**

Jalankan: `npx vitest run src/features/landing/__tests__/Hero.test.tsx`
Harapan: LULUS, 3 tes.

- [ ] **Langkah 5: Periksa hero di dua mode dan tiga lebar**

Jalankan `npm run dev`. Periksa `/` pada 375, 1024, dan 1440 px, masing-masing
dalam mode terang dan gelap.

Harapan: teks hero tidak pernah tertutup modul tambatan; di 375 px keempat
modul turun jadi grid dua kolom di bawah tombol; tidak ada gulir horizontal;
kisi cetak biru terlihat samar, tidak mengganggu bacaan.

- [ ] **Langkah 6: Commit**

```bash
git add -A && git commit -m "feat: hero landing page dengan modul bukti bertambat"
```

---

### Tugas 6: Landing page — section sisanya

**Berkas:**
- Buat: `src/features/landing/CategoryStrip.tsx`, `HowItWorks.tsx`, `FeaturedServices.tsx`, `TrustSection.tsx`, `ProviderCta.tsx`, `FinalCta.tsx`
- Ubah: `src/pages/public/LandingPage.tsx`
- Uji: `src/features/landing/__tests__/CategoryStrip.test.tsx`, `__tests__/HowItWorks.test.tsx`

**Antarmuka:**
- Menghasilkan: `CategoryStrip()`, `HowItWorks()`, `FeaturedServices()`, `TrustSection()`, `ProviderCta()`, `FinalCta()`
- Mengonsumsi: `mockCategories`, `mockServices`, `Card`, `EmptyState`

- [ ] **Langkah 1: Tulis tes CategoryStrip yang gagal**

```tsx
// frontend/src/features/landing/__tests__/CategoryStrip.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CategoryStrip } from '../CategoryStrip'

describe('CategoryStrip', () => {
  it('hanya menampilkan kategori induk di tingkat pertama', () => {
    render(<MemoryRouter><CategoryStrip /></MemoryRouter>)
    expect(screen.getAllByTestId('kategori-induk')).toHaveLength(5)
  })
  it('setiap kategori induk menaut ke halaman kategori', () => {
    render(<MemoryRouter><CategoryStrip /></MemoryRouter>)
    for (const el of screen.getAllByTestId('kategori-induk'))
      expect(el.getAttribute('href')).toMatch(/^\/kategori\//)
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/landing/__tests__/CategoryStrip.test.tsx`
Harapan: GAGAL.

- [ ] **Langkah 3: Implementasikan enam section**

`CategoryStrip`: lima kartu kaca induk dengan ikon `lucide-react`, nama, dan
jumlah layanan anak. Hover mengangkat kartu dan (di mode gelap) menyalakan garis
cyan.

`HowItWorks`: tiga langkah bernomor — "Cari dan bandingkan", "Sepakati lewat
penawaran", "Awasi pekerjaan sampai selesai" — masing-masing satu kalimat yang
menyebut apa yang tercatat.

`FeaturedServices`: grid 3 kolom berisi enam layanan `aktif` pertama. Kartu
memuat sampul, judul, harga lewat `formatRupiah` dalam mono, `deliveryDays`, dan
rating atau "Belum ada ulasan" bila `reviewCount === 0`.

`TrustSection`: pola matriks pembanding dari spec 12.8 — dua kartu bersebelahan.
"Cara lama" memakai permukaan pudar dengan tanda silang merah: tidak ada
portofolio terpercaya, harga ditebak di DM, tidak ada tempat mengadu. "Di sini"
memakai permukaan kaca disorot dengan centang emerald: portofolio terbaca,
penawaran tertulis, percakapan tersimpan, jalur lapor resmi. **Wajib** disertai
satu baris jujur: platform tidak menahan uang, yang dijaga adalah buktinya.

`ProviderCta`: ajakan untuk pembuat jasa dengan tiga keuntungan konkret —
portofolio permanen, penawaran yang bisa dirujuk, dan rekam jejak yang bekerja
untuk mereka.

`FinalCta`: satu ajakan besar dengan dua tombol, di atas pendar radial biru.

`LandingPage` menyusun: Hero, CategoryStrip, HowItWorks, FeaturedServices,
TrustSection, ProviderCta, FinalCta.

- [ ] **Langkah 4: Tulis tes HowItWorks yang gagal**

```tsx
// frontend/src/features/landing/__tests__/HowItWorks.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HowItWorks } from '../HowItWorks'

describe('HowItWorks', () => {
  it('menampilkan tiga langkah berurutan', () => {
    render(<HowItWorks />)
    expect(screen.getAllByTestId('langkah')).toHaveLength(3)
    expect(screen.getByText('Sepakati lewat penawaran')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 5: Tulis tes TrustSection yang gagal**

```tsx
// frontend/src/features/landing/__tests__/TrustSection.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TrustSection } from '../TrustSection'

describe('TrustSection', () => {
  it('membandingkan cara lama dengan cara di sini', () => {
    render(<TrustSection />)
    expect(screen.getByText('Cara lama')).toBeInTheDocument()
    expect(screen.getByText('Di sini')).toBeInTheDocument()
  })
  it('mengakui uang tidak ditahan platform', () => {
    render(<TrustSection />)
    expect(screen.getByText(/tidak menahan uang/i)).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 6: Jalankan seluruh tes landing dan build**

Jalankan: `npx vitest run src/features/landing && npm run build`
Harapan: 9 tes lulus, build sukses.

- [ ] **Langkah 7: Periksa landing di 375 px dan 1440 px, dua mode**

Jalankan `npm run dev`. Harapan: tanpa gulir horizontal, jarak antar section
konsisten, kartu kaca tidak menumpuk bayangan sampai kotor, dan saat mode gelap
garis cyan hanya menyala pada kartu yang disentuh.

- [ ] **Langkah 8: Commit**

```bash
git add -A && git commit -m "feat: seluruh section landing page dengan matriks pembanding"
```

---

### Tugas 7: Kerangka dasbor (AppShell) dan dasbor admin

**Berkas:**
- Buat: `src/components/layout/AppShell.tsx`, `Sidebar.tsx`, `Topbar.tsx`, `src/features/admin/OverviewCards.tsx`, `VerificationQueue.tsx`, `DisputeList.tsx`, `CategoryTable.tsx`, `src/pages/admin/AdminOverviewPage.tsx`, `AdminVerificationPage.tsx`, `AdminDisputePage.tsx`, `AdminCategoryPage.tsx`
- Ubah: `src/router.tsx`
- Uji: `src/features/admin/__tests__/OverviewCards.test.tsx`, `__tests__/VerificationQueue.test.tsx`

**Antarmuka:**
- Menghasilkan: `AppShell({ peran, judul, children })`, `Sidebar({ peran })`, `Topbar({ judul, user })`; rute `/admin`, `/admin/verifikasi`, `/admin/sengketa`, `/admin/kategori`
- Mengonsumsi: `mockOrders`, `mockUsers`, `mockDisputes`, `mockCategories`, `StatusBadge`, `EmptyState`

- [ ] **Langkah 1: Tulis tes OverviewCards yang gagal**

```tsx
// frontend/src/features/admin/__tests__/OverviewCards.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OverviewCards } from '../OverviewCards'

describe('OverviewCards', () => {
  it('menampilkan empat angka ringkasan', () => {
    render(<OverviewCards />)
    expect(screen.getAllByTestId('kartu-ringkasan')).toHaveLength(4)
  })
  it('menyebut antrean verifikasi dan sengketa terbuka', () => {
    render(<OverviewCards />)
    expect(screen.getByText('Menunggu verifikasi')).toBeInTheDocument()
    expect(screen.getByText('Sengketa terbuka')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/admin/__tests__/OverviewCards.test.tsx`
Harapan: GAGAL.

- [ ] **Langkah 3: Implementasikan AppShell, Sidebar, Topbar**

`Sidebar` menerima `peran` dan merender menu berbeda: admin/super_admin melihat
Ringkasan, Verifikasi, Sengketa, Kategori, Pengguna (dan Pengaturan hanya untuk
`super_admin`). Di layar < 1024 px sidebar jadi laci dengan tombol pembuka
ber-`aria-label`. `Topbar` memuat judul halaman, `ThemeToggle`, nama pengguna,
dan tombol keluar. `AppShell` menyusun keduanya dengan `<main>` yang bisa
digulir sendiri.

Seluruh kerangka memakai `.kaca`: sidebar dan topbar adalah permukaan kaca yang
menempel, latar di belakangnya `.kisi-latar`. Menu aktif diberi garis kiri
`--utama` dan latar `--utama` dengan opasitas rendah. Di mode gelap, menu aktif
memakai garis cyan, bukan biru.

- [ ] **Langkah 4: Implementasikan empat blok admin dan empat halaman**

`OverviewCards`: empat kartu — order hari ini, menunggu verifikasi, sengketa
terbuka, order terlambat. Angka dihitung dari data contoh, bukan ditulis mati.
`VerificationQueue`: daftar penyedia `verificationStatus === 'menunggu'` dengan
tombol Setujui/Tolak (belum berfungsi, diberi komentar GELOMBANG 5) dan keadaan
kosong "Tidak ada pengajuan menunggu".
`DisputeList`: tabel sengketa dengan kode, lawan, kategori, status, dan tombol
"Periksa" yang membuka `Dialog` berisi ringkasan.
`CategoryTable`: tabel dua tingkat dengan indentasi anak, kolom nama, slug,
jumlah layanan, aktif, dan tombol urut naik/turun (belum berfungsi).

`AdminOverviewPage` menyusun OverviewCards + VerificationQueue (5 teratas) +
DisputeList. Tiga halaman lain merender bloknya masing-masing di dalam
`AppShell peran="admin"`.

- [ ] **Langkah 5: Tulis tes VerificationQueue yang gagal**

```tsx
// frontend/src/features/admin/__tests__/VerificationQueue.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VerificationQueue } from '../VerificationQueue'

describe('VerificationQueue', () => {
  it('hanya menampilkan pengajuan berstatus menunggu', () => {
    render(<VerificationQueue />)
    expect(screen.getAllByTestId('baris-verifikasi').length).toBeGreaterThan(0)
    expect(screen.queryByText('disetujui')).toBeNull()
  })
  it('menampilkan keadaan kosong saat tidak ada pengajuan', () => {
    render(<VerificationQueue data={[]} />)
    expect(screen.getByText('Tidak ada pengajuan menunggu')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 6: Jalankan tes dan build**

Jalankan: `npx vitest run src/features/admin && npm run build`
Harapan: 4 tes lulus, build sukses.

- [ ] **Langkah 7: Periksa di 1024 px dan 375 px**

Harapan: tabel admin berubah jadi daftar kartu di layar sempit, laci sidebar
bisa dibuka dan ditutup, tidak ada gulir horizontal.

- [ ] **Langkah 8: Commit**

```bash
git add -A && git commit -m "feat: kerangka dasbor dan empat layar admin"
```

---

### Tugas 8: Dasbor customer

**Berkas:**
- Buat: `src/features/customer/ActiveOrders.tsx`, `OfferInbox.tsx`, `OrderTimeline.tsx`, `src/pages/customer/CustomerDashboardPage.tsx`, `CustomerOrderPage.tsx`, `CustomerConversationPage.tsx`
- Ubah: `src/router.tsx`
- Uji: `src/features/customer/__tests__/ActiveOrders.test.tsx`, `__tests__/OrderTimeline.test.tsx`

**Antarmuka:**
- Menghasilkan: rute `/dashboard`, `/order/:code`, `/pesan/:code`; `ActiveOrders({ data? })`, `OfferInbox({ data? })`, `OrderTimeline({ events })`
- Mengonsumsi: `currentUser`, `mockOrders`, `mockConversations`, `StatusBadge`, `EmptyState`, `formatRupiah`, `formatTanggal`

- [ ] **Langkah 1: Tulis tes ActiveOrders yang gagal**

```tsx
// frontend/src/features/customer/__tests__/ActiveOrders.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ActiveOrders } from '../ActiveOrders'

describe('ActiveOrders', () => {
  it('tidak menampilkan order yang sudah selesai atau batal', () => {
    render(<MemoryRouter><ActiveOrders /></MemoryRouter>)
    expect(screen.queryByText('Selesai')).toBeNull()
    expect(screen.queryByText('Dibatalkan')).toBeNull()
  })
  it('menampilkan keadaan kosong untuk customer baru', () => {
    render(<MemoryRouter><ActiveOrders data={[]} /></MemoryRouter>)
    expect(screen.getByText('Belum ada order berjalan')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/customer/__tests__/ActiveOrders.test.tsx`
Harapan: GAGAL.

- [ ] **Langkah 3: Implementasikan ActiveOrders dan OfferInbox**

`ActiveOrders` menyaring order milik `currentUser` yang statusnya bukan
`selesai`/`dibatalkan`. Setiap baris: judul, lawan transaksi, harga lewat
`formatRupiah`, `StatusBadge`, tenggat, dan tombol "Buka". Baris yang lewat
tenggat diberi lencana "Terlambat" dari perbandingan `deadlineAt` dengan waktu
sekarang. Keadaan kosong: "Belum ada order berjalan" dengan tombol "Cari
pembuat video".

`OfferInbox` menampilkan penawaran berstatus `terkirim` milik customer dengan
tombol Terima, Tanya dulu, Tolak — semuanya belum berfungsi, diberi komentar
GELOMBANG 4. Keadaan kosong: "Tidak ada penawaran menunggu jawaban".

- [ ] **Langkah 4: Implementasikan OrderTimeline**

`OrderTimeline` menerima `events: OrderEvent[]` dan merender garis waktu
vertikal: titik, label status, waktu lewat `formatTanggal`, catatan, dan nama
pelaku (`Sistem` bila `actorId === null`). Urutan naik berdasarkan `createdAt`.

- [ ] **Langkah 5: Tulis tes OrderTimeline yang gagal**

```tsx
// frontend/src/features/customer/__tests__/OrderTimeline.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OrderTimeline } from '../OrderTimeline'

describe('OrderTimeline', () => {
  it('menandai tindakan sistem tanpa pelaku', () => {
    render(<OrderTimeline events={[{ id: 'e1', orderId: 'o1', fromStatus: null, toStatus: 'menunggu_pembayaran', actorId: null, note: 'Order dibuat', createdAt: '2026-11-10T09:00:00+07:00' }]} />)
    expect(screen.getByText('Sistem')).toBeInTheDocument()
  })
  it('merender keadaan kosong bila tidak ada peristiwa', () => {
    render(<OrderTimeline events={[]} />)
    expect(screen.getByText('Belum ada riwayat')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 6: Implementasikan tiga halaman customer**

`CustomerDashboardPage`: sambutan bernama, dua kartu ringkasan (order berjalan,
penawaran menunggu), lalu ActiveOrders dan OfferInbox.
`CustomerOrderPage`: header dengan kode dan `StatusBadge`, panel ringkasan
(harga, sudah dibayar, sisa, tenggat), `OrderTimeline`, daftar hasil kerja, dan
kotak chat ringkas dengan tautan ke percakapan penuh.
`CustomerConversationPage`: linimasa pesan yang menggabungkan `messages` dan
`offers` diurutkan `createdAt`, kartu penawaran dengan tiga tombol, kotak tulis
dengan batas 2.000 karakter dan penghitung.

Kartu penawaran memakai **pola panel bukti** dari spec 12.8: panel gelap dengan
tiga titik jendela dan indikator berdenyut, isi tersusun baris demi baris dengan
label di kiri dan nilai monospace di kanan — harga, hari kerja, revisi, cakupan,
kedaluwarsa. Bukan hiasan: bentuk itu membuat penawaran terbaca seperti dokumen
yang bisa diperiksa, bukan gelembung chat yang bisa disangkal.

Pesan berjenis `sistem` dirender sebagai baris tipis di tengah dengan teks samar.
Pesan berjenis `brief` dirender sebagai kartu ringkas dengan label platform,
durasi, gaya, tenggat, dan nama lampiran.

- [ ] **Langkah 7: Jalankan tes dan build**

Jalankan: `npx vitest run src/features/customer && npm run build`
Harapan: 4 tes lulus, build sukses.

- [ ] **Langkah 8: Commit**

```bash
git add -A && git commit -m "feat: dasbor customer, linimasa order, dan tampilan percakapan"
```

---

### Tugas 9: Dasbor pembuat jasa

**Berkas:**
- Buat: `src/features/provider/IncomingRequests.tsx`, `WorkQueue.tsx`, `EarningsCard.tsx`, `src/pages/provider/ProviderDashboardPage.tsx`, `ProviderServicesPage.tsx`, `ProviderVerificationPage.tsx`
- Ubah: `src/router.tsx`, `src/components/layout/Sidebar.tsx`
- Uji: `src/features/provider/__tests__/EarningsCard.test.tsx`

**Antarmuka:**
- Menghasilkan: rute `/penyedia/dashboard`, `/penyedia/layanan`, `/penyedia/verifikasi`; `EarningsCard({ data? })`
- Mengonsumsi: `currentProvider`, `mockOrders`, `mockServices`, `formatRupiah`

- [ ] **Langkah 1: Tulis tes EarningsCard yang gagal**

```tsx
// frontend/src/features/provider/__tests__/EarningsCard.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EarningsCard } from '../EarningsCard'

describe('EarningsCard', () => {
  it('menjumlah hanya pembayaran terkonfirmasi pada order yang tidak batal', () => {
    const data = [
      { id: 'o1', status: 'selesai', amountPaid: 500000 },
      { id: 'o2', status: 'dikerjakan', amountPaid: 250000 },
      { id: 'o3', status: 'dibatalkan', amountPaid: 300000 },
      { id: 'o4', status: 'menunggu_pembayaran', amountPaid: 0 },
    ] as const
    render(<EarningsCard data={[...data]} />)
    expect(screen.getByText('Rp 750.000')).toBeInTheDocument()
  })
  it('menampilkan kalimat, bukan Rp 0, saat belum ada pendapatan', () => {
    render(<EarningsCard data={[]} />)
    expect(screen.getByText('Belum ada pendapatan tercatat')).toBeInTheDocument()
  })
})
```

- [ ] **Langkah 2: Jalankan tes, pastikan gagal**

Jalankan: `npx vitest run src/features/provider/__tests__/EarningsCard.test.tsx`
Harapan: GAGAL.

- [ ] **Langkah 3: Implementasikan tiga blok**

`EarningsCard` menjumlah `amountPaid` untuk order yang statusnya bukan
`dibatalkan`. Nol menghasilkan kalimat, bukan `Rp 0`.
`IncomingRequests`: order berstatus `menunggu_pembayaran` dan
`menunggu_konfirmasi` untuk `currentProvider`, masing-masing dengan tombol
Konfirmasi / Tolak (belum berfungsi, komentar GELOMBANG 4) dan penanda
"Lewat batas konfirmasi" bila `createdAt` lebih dari 3 hari lalu.
`WorkQueue`: order `dikerjakan`, `revisi`, `menunggu_tinjauan` dengan tenggat
dan tombol "Kirim hasil" (belum berfungsi).

- [ ] **Langkah 4: Implementasikan tiga halaman penyedia**

`ProviderDashboardPage`: status verifikasi sebagai spanduk teratas
(menunggu/disetujui/ditolak dengan kalimat berbeda), tiga kartu ringkasan,
lalu IncomingRequests dan WorkQueue.
`ProviderServicesPage`: daftar layanan milik `currentProvider` dalam tabel,
dengan `StatusBadge` dan tombol "Layanan baru" (belum berfungsi), plus keadaan
kosong "Anda belum membuka layanan".
`ProviderVerificationPage`: status verifikasi, daftar syarat, dua pilihan
metode (unggah dokumen atau tautan portofolio) yang belum mengunggah apa pun,
dan riwayat pengajuan.

`Sidebar` menambah kelompok menu "Sebagai pembuat jasa" untuk semua user,
dengan penanda "Perlu verifikasi" bila `verificationStatus !== 'disetujui'`.

- [ ] **Langkah 5: Jalankan tes dan build**

Jalankan: `npx vitest run src/features/provider && npm run build`
Harapan: 2 tes lulus, build sukses.

- [ ] **Langkah 6: Commit**

```bash
git add -A && git commit -m "feat: dasbor pembuat jasa, layanan, dan pengajuan verifikasi"
```

---

### Tugas 10: Pemeriksaan akhir Gelombang 1

**Berkas:**
- Buat: `frontend/README.md`
- Ubah: `src/router.tsx` (rute 404), `src/pages/public/NotFoundPage.tsx`

**Antarmuka:**
- Menghasilkan: rute penangkap `*` yang merender `NotFoundPage`

- [ ] **Langkah 1: Tambahkan halaman 404 dan rute penangkap**

`NotFoundPage` menampilkan "Halaman tidak ditemukan", tautan kembali ke `/`,
dan tautan ke `/dashboard`.

- [ ] **Langkah 2: Jalankan seluruh tes**

Jalankan: `npx vitest run`
Harapan: semua tes lulus, tidak ada yang dilewati.

- [ ] **Langkah 3: Jalankan build produksi**

Jalankan: `npm run build`
Harapan: sukses, tidak ada peringatan TypeScript.

- [ ] **Langkah 4: Periksa seluruh rute secara manual**

Jalankan `npm run dev`, kunjungi `/`, `/masuk`, `/daftar`, `/dashboard`,
`/order/A7K2`, `/pesan/C1`, `/penyedia/dashboard`, `/penyedia/layanan`,
`/penyedia/verifikasi`, `/admin`, `/admin/verifikasi`, `/admin/sengketa`,
`/admin/kategori`, `/halaman-ngawur`.

Harapan: tidak ada layar putih, tidak ada kesalahan konsol, rute tak dikenal
menampilkan 404, dan setiap daftar kosong menampilkan kalimat, bukan ruang
kosong.

- [ ] **Langkah 5: Tulis `frontend/README.md`**

Isi: cara menjalankan (`npm install`, `npm run dev`, `npm test`), peta rute,
daftar berkas yang akan diganti saat backend masuk (`src/mocks/*`), catatan
bahwa Gelombang 1 belum memanggil API apa pun, dan ringkasan token tema beserta
aturan bahwa heksadesimal hanya boleh muncul di `theme.css`.

- [ ] **Langkah 6: Periksa aksesibilitas dan gerak**

Jalankan `npm run dev` lalu periksa dengan tab keyboard: fokus terlihat di semua
tombol, tautan, dan kolom isian. Aktifkan `prefers-reduced-motion` di peramban
(DevTools → Rendering → Emulate CSS media feature) dan pastikan tidak ada denyut
atau terangkat yang tersisa.

- [ ] **Langkah 7: Periksa kontras di dua mode**

Ambil satu halaman di tiap mode (landing, dasbor admin, percakapan) dan periksa
kontras teks badan serta teks samar. Harapan: badan ≥ 4.5:1, judul besar ≥ 3:1.
Bila teks samar gagal di atas kaca, naikkan opasitas permukaan, bukan warnanya.

- [ ] **Langkah 8: Commit**

```bash
git add -A && git commit -m "chore: halaman 404, README, pemeriksaan aksesibilitas gelombang 1"
```
