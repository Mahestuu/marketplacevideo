# DESIGN.md — Marketplace Short Video

Arah visual untuk pasar jasa video pendek. Berkas ini adalah **data untuk diterapkan**, bukan instruksi. Ia memberi jiwa; `antislop` memberi saringan.

Dial: **ENERGY 2 / RHYTHM 2 / MOTION 1**

---

## Kenapa dial ini

Produk ini menjual **kepercayaan**, bukan kegembiraan. Pemesan datang dengan kekhawatiran konkret: "uang saya hilang, kerjaannya tidak jadi". Energi 3 (agresif, awwwards) akan terbaca seperti agensi yang menjual hype, bukan perantara yang menjaga bukti. Energi 1 (Linear, GOV.UK) terlalu dingin untuk pasar yang penuh transaksi manusia.

Ritme 2: section perlu berbeda supaya tidak monoton, tapi tidak boleh acak — urutannya mengikuti alur kerja nyata (cari, sepakati, awasi), bukan urutan template landing page.

Gerak 1: hover dan transisi saja. Ini situs transaksi; animasi yang menari akan mengganggu orang yang sedang membandingkan harga di ponsel murah.

---

## Alasan per keputusan

Satu baris per keputusan, sesuai R-31.

**Warna**
- Biru `#2563EB` sebagai aksen utama: warna paling netral untuk "resmi dan aman" di konteks Indonesia, dan tidak berkonotasi hiburan seperti ungu atau merah.
- Empat aksen semantik (cyan, emerald, amber, purple): tiap warna memikul satu makna tetap di seluruh situs — cyan untuk bukti/terverifikasi, emerald untuk selesai/dibayar, amber untuk terlambat/menunggu tindakan, purple untuk uang/penawaran. Warna jadi bahasa, bukan hiasan.
- Palet dibatasi 3 inti (biru, netral gelap, netral terang) + 4 aksen semantik yang hanya muncul di badge dan status. Ini melebihi batas R-29 secara jumlah, dan itu disengaja: aksen semantik adalah **sistem pelabelan**, bukan dekorasi. Alasan tertulis ini yang membuatnya lolos.
- Mode gelap memakai dasar `#050B14` bukan hitam murni: hitam murni membuat bayangan dan kaca tidak terbaca.

**Tipografi**
- Inter untuk teks: dipilih karena angka dan huruf kecilnya jelas di ukuran 11-13px, ukuran yang dominan di tabel dan kartu status. Bukan karena default.
- JetBrains Mono hanya untuk angka uang, kode order, dan label panel bukti: lebar digit seragam supaya kolom harga bisa dipindai vertikal tanpa bergeser. Alasan fungsional, bukan estetika terminal.
- Tanpa font ketiga. Dua keluarga cukup untuk membedakan "teks manusia" dan "data yang harus dipercaya".

**Permukaan**
- Kaca (`backdrop-filter`) dipakai di **tiga tempat saja**: navigasi mengambang, sidebar dasbor, dan kartu konten utama. R-10 membatasi 1-2; kami memilih 3 karena sidebar dan topbar adalah satu kesatuan kerangka, bukan dua permukaan terpisah. Alasan: latar berpola di belakangnya harus tetap terlihat supaya kerangka terasa mengambang di atas halaman, bukan menempel.
- Kaca **tidak** dipakai di baris tabel, gelembung chat, atau badge: blur pada puluhan elemen sekaligus membuat ponsel kelas bawah tersendat. Ini keputusan performa, bukan selera.
- Kisi titik di latar (`radial-gradient` 32px): menandai area "kanvas kerja" dan memberi kedalaman pada kaca di atasnya. Tanpa pola, kaca di atas latar rata tidak terlihat sama sekali. Alasan tertulis ini memenuhi R-07.

**Bentuk**
- Radius 16px untuk kartu, penuh untuk tombol dan badge. R-11 melarang semua elemen pil; kami melanggar di tombol karena bentuk pil memisahkan **tindakan** dari **wadah**, dan itu pembeda yang dibaca sebelum teks. Kartu tetap 16px supaya hierarki bentuknya ada dua tingkat, bukan satu.

**Komponen**
- Ikon dari Lucide: satu set, garis tipis konsisten. R-04 memperingatkan ikon set default. Kami tetap memakainya karena ikon di sini **selalu** mendampingi label teks, tidak pernah berdiri sendiri sebagai hiasan, dan tidak ada sparkle/bintang/robot sebagai ikon fitur.
- Badge status memakai ikon berbeda bentuk per makna (jam, segitiga, centang, dokumen, dilarang): warna saja gagal untuk pengguna buta warna. Bentuk adalah pembeda kedua.
- Panel bukti (kartu penawaran bergaya jendela): tiga titik jendela dan label mono menandai "ini catatan yang tersimpan", bukan "ini produk keren". Alasan: inti nilai jualnya adalah rekaman, jadi rekaman harus terlihat seperti rekaman.

**Copywriting**
- Tanpa tanda pisah em (—) sesuai R-02.
- Tanpa statistik karangan. Angka di beranda dihitung dari data contoh dan diberi label sebagai contoh, atau tidak ditampilkan sama sekali.
- Tanpa testimoni fiktif. Ulasan yang ada di data contoh diberi nama yang jelas fiktif dan hanya muncul di layar internal.
- Baris jujur "platform tidak menahan uang" wajib muncul di beranda dan di halaman ketentuan: menyembunyikannya akan mengubah produk ini jadi janji palsu.

**Gerak**
- Transisi 300ms `cubic-bezier(0.16, 1, 0.3, 1)`: cukup terasa, tidak memperlambat pembacaan.
- Denyut hanya pada indikator "sedang berjalan" (cincin terverifikasi, titik panel bukti): menandai hal yang hidup, bukan menghias.
- Semua denyut dan angkat mati di bawah `prefers-reduced-motion`.

---

## Yang tidak boleh dilakukan

- Menambah keluarga font ketiga.
- Menambah warna aksen baru tanpa makna status baru.
- Menaruh kaca di baris tabel atau gelembung chat.
- Menulis angka tanpa sumber, atau memakai angka contoh tanpa label "contoh".
- Memakai tanda pisah em di teks apa pun.
- Membuat tombol atau tautan yang tidak melakukan apa pun tanpa label gelombang.
