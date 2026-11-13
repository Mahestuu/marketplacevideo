# Frontend — Marketplace Short Video

React SPA untuk pasar jasa pembuatan short video. **Gelombang 1: seluruh layar
dengan data contoh, tanpa satu pun panggilan jaringan.**

## Menjalankan

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm test         # vitest, sekali jalan
npm run build    # bundel produksi ke dist/
npm run preview  # menyajikan dist/ di :4173
```

Butuh Node 22. Backend Laravel ada di root repo (`../`), tapi Gelombang 1 tidak
menyentuhnya.

## Peta rute

| Rute | Halaman | Status |
|---|---|---|
| `/` | Beranda: hero, kategori, cara kerja, layanan | jadi |
| `/masuk` | Masuk (tab pelanggan/penyedia lewat `?peran=`) | kirim palsu, G2 |
| `/daftar` | Daftar akun | kirim palsu, G2 |
| `/lupa-sandi` | Placeholder | G2 |
| `/ketentuan`, `/privasi` | Placeholder | G4 |
| `/kategori` | Daftar kategori | placeholder, G3 |
| `/dashboard` | Dasbor pelanggan: order aktif, penawaran masuk | jadi |
| `/order/:code` | Detail order + linimasa bukti | jadi |
| `/pesan/:code` | Percakapan, penawaran, brief | kirim dinonaktifkan, G4 |
| `/penyedia/dashboard` | Dasbor pembuat jasa | jadi |
| `/penyedia/layanan` | Layanan saya | tombol nonaktif, G3 |
| `/penyedia/verifikasi` | Pengajuan verifikasi | unggah nonaktif, G3 |
| `/admin` | Ringkasan admin | jadi |
| `/admin/verifikasi` | Antrean verifikasi | setujui/tolak nonaktif, G5 |
| `/admin/sengketa` | Daftar sengketa | pratinjau saja, G5 |
| `/admin/kategori` | CRUD kategori | tombol nonaktif, G5 |
| `/admin/pengguna` | Daftar pengguna + cari | jadi |
| `/admin/pengaturan` | Placeholder | G5 |
| `*` | Halaman tidak ditemukan | jadi |

Tombol yang belum tersambung selalu `disabled` dan berkomentar menyebut
gelombangnya. Tidak ada tautan yang berpura-pura berfungsi.

## Yang diganti saat backend masuk

Semua data contoh ada di `src/mocks/`. Gelombang 2 menghapus panggilan langsung
ke berkas-berkas ini dan menggantinya dengan query TanStack Query:

| Berkas | Isi |
|---|---|
| `src/mocks/users.ts` | `currentUser`, `currentProvider` (u-3), `currentAdmin`, `currentSuperAdmin` (u-0) |
| `src/mocks/orders.ts` | Delapan order di tujuh status, helper `orderUntuk`/`orderAktif` |
| `src/mocks/services.ts` | Layanan + portofolio |
| `src/mocks/categories.ts` | Lima kategori induk dengan anak |
| `src/mocks/conversations.ts` | Percakapan, pesan, penawaran (OF-1..OF-4) |
| `src/mocks/disputes.ts` | Dua sengketa |

Kontrak tipe sudah final di `src/types/`. Backend wajib mengikuti bentuk itu,
bukan sebaliknya.

## Tema

Nilai heksadesimal **hanya** boleh muncul di `src/styles/theme.css`. Tidak ada
hex di komponen. Pengecualian tunggal: `GoogleButton` (warna merek Google).

Dua mode wajib hidup berdampingan. Sakelar menulis `localStorage.tema` dan
`<html class="dark">`. Skrip kecil di `index.html` memasang kelas sebelum React
dimuat supaya tidak ada kedip.

`dark:` di `global.css` diarahkan ke kelas, bukan `prefers-color-scheme`:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Tanpa baris itu, Tailwind 4 menyalakan `dark:` mengikuti tema OS — pengguna
bertema terang di OS gelap akan melihat warna gelap yang salah.

### Token inti

| Token | Terang | Gelap |
|---|---|---|
| `--latar-dari` | `#f8fafc` | `#050b14` |
| `--teks` | `#0f172a` | `#f8fafc` |
| `--teks-kedua` | `#475569` | `#94a3b8` |
| `--teks-samar` | `#5f6b7d` | `#7a8798` |
| `--utama` | `#2563eb` | sama |
| `--cyan-teks` | `#0e7490` | `#22d3ee` |
| `--emerald-teks` | `#047857` | `#34d399` |
| `--amber-teks` | `#b45309` | `#fbbf24` |
| `--purple-teks` | `#7e22ce` | `#c084fc` |

Aksen membawa arti, bukan hiasan: cyan = terverifikasi/bukti, emerald =
selesai/dibayar, amber = terlambat/menunggu, purple = penawaran/uang, merah =
bahaya/ditangguhkan. Untuk teks di atas latar terang pakai varian `*-teks`;
warna mentah (`text-cyan`) hanya lolos di mode gelap.

Panel bukti (penawaran) sengaja gelap di kedua mode — menandai "ini catatan
tersimpan", bukan permukaan tema. Token `--panel-*` nilainya tetap.

## Aksesibilitas

- Setiap elemen fokus terlihat. Kolom isian memakai `outline-2` native karena
  cincin `ring` Tailwind 4 tidak menghasilkan bayangan di sini.
- `prefers-reduced-motion: reduce` mematikan semua denyut dan angkat.
- Kontras terukur 40 pasangan warna di dua mode, semua ≥ 4.5:1 (teks besar
  ≥ 3:1). Diukur dengan `antislop-human/contrast-check.py`.
- Setiap layar layak di 375px tanpa gulir horizontal. Tabel yang tidak muat
  diganti kartu di bawah 768px.

## Keputusan visual

`DESIGN.md` di root repo mencatat satu baris alasan untuk setiap keputusan yang
melanggar aturan antislop (glass, kisi titik, dua font, gradien, tombol pil,
tiga langkah, Lucide).
