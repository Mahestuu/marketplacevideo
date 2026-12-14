# DESIGN.md — EVICOMP — Editing Video Composite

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

---

## Gelombang 2 — catatan sambungan data

- **Angka ringkasan tidak pernah menebak.** Selama memuat tampil `·`; bila permintaan gagal tampil `—`. Nol hanya dipakai kalau server benar-benar berkata nol. Menampilkan nol untuk "tidak tahu" adalah kebohongan yang paling mudah terjadi di dasbor.
- **`--utama-teks` (#1d4ed8 terang, #93c5fd gelap) lahir karena aksen mentah gagal.** `text-utama` di atas `bg-utama/12` hanya 4.37:1 — di bawah ambang 4.5. Aksen mentah tetap dipakai untuk ikon dan garis; teks di atas latar aksen memakai token `-teks`.
- **`--amber-teks` terang digelapkan** `#b45309` → `#92400e`: latar badge amber 14% membuat pasangan lama jatuh ke 4.51:1, terlalu dekat dengan ambang.
- **Label kategori di atas sampul layanan memakai `bg-slate-950/75`**, bukan `bg-black/40`. Sampul adalah gradien tiga warna; latar 40% tidak menjamin 4.5:1 di semua titik gradien.
- **Kontrol nonaktif dikecualikan dari uji kontras** (WCAG 1.4.3): `Layanan baru` 4.19:1 dan `Pilih berkas` 4.04:1 sengaja dibiarkan redup, karena meredupkan adalah cara mengatakan "belum bisa dipakai". Keduanya sudah berlabel gelombang.
- **`ShellSesi` menolak peran yang tidak berhak dengan kalimat**, bukan dengan kerangka kosong: pengguna biasa yang membuka `/admin` melihat alasan dan tautan ke dasbornya.
- **Pagar peran di klien bukan pengganti pagar di server.** Policy Laravel tetap memutuskan; `ShellSesi` hanya mencegah orang menatap layar kosong.

---

## Gelombang 3 — katalog dan portofolio

- **Kartu editor tidak memakai kaca.** Kaca disimpan untuk panel besar; kartu muncul berderet sepuluh sekaligus, dan sepuluh lapisan `backdrop-blur` membuat gulir di ponsel tersendat. Garis tipis sudah cukup memisahkan.
- **Lencana "BARU" menggantikan `★ 0.0 (0)`.** Bintang nol adalah hukuman untuk editor yang belum punya order; teks "BARU" adalah keterangan. Warna lencana abu-abu karena belum ada bukti, bukan karena buruk.
- **Aksen membawa arti, bukan dekorasi.** Cyan hanya untuk terverifikasi, emerald hanya untuk selesai, amber hanya untuk menunggu. Editor belum terverifikasi tidak boleh mendapat cyan meski tampilannya jadi lebih menarik.
- **Sampul karya selalu 16:9 dan dipotong di tengah.** Dinding karya bergaya Instagram butuh tinggi seragam; rasio berbeda membuat baris bergerigi. Potongan tengah dipilih karena wajah dan subjek biasanya di tengah frame video.
- **Tab format selalu dua, meski satu kosong.** Backend belum mengirim format tersedia per subkategori. Menyembunyikan tab yang isinya tidak diketahui lebih buruk daripada menampilkan tab yang mungkin kosong — dan halaman menyebutkan bila kosong, bukan berpura-pura.
- **`/layanan/{slug}` menyebut harga sebagai jangkar, di badan halaman.** Customer yang datang dari marketplace lain mengharapkan tombol pesan dengan harga patok. Menyembunyikan fakta negosiasi sampai setelah klik adalah bentuk lain dari berbohong.
- **Tombol "Mulai percakapan" nonaktif dan berlabel "Gelombang 4".** Percakapan belum ada; tombol yang tampak berfungsi lalu tidak melakukan apa pun merusak kepercayaan lebih cepat daripada tombol redup yang jujur.
- **Kategori wajib saat menambah karya.** Karya tanpa kategori tidak muncul di katalog mana pun — ia hanya hidup di profil. Membiarkannya opsional berarti editor bisa mengisi portofolio berjam-jam lalu tetap tak terlihat.
- **Tautan video divalidasi sebagai URL di klien dan server.** Portofolio yang seluruh isinya tautan rusak adalah portofolio yang tidak berguna; ini satu-satunya bidang yang kesalahannya langsung terlihat customer.

---

## Gelombang 4 — percakapan dan transaksi

- **Gelembung pesan tidak memakai kaca.** Satu thread bisa berisi ratusan gelembung; `backdrop-blur` bertumpuk membuat gulir tersendat di ponsel kelas menengah. Kaca disimpan untuk panel percakapan, bukan tiap barisnya.
- **Pesan sistem tampil di tengah, mono, 10.5px.** Ia bukan percakapan — ia penanda konteks ("percakapan dibuka"). Menggayakannya seperti pesan orang membuat thread terbaca seolah ada pihak ketiga yang ikut bicara.
- **Penawaran tampil sebagai kartu ungu, bukan gelembung teks.** Angka yang mengikat dua orang tidak boleh terbaca sebagai kalimat yang bisa ditafsirkan berbeda. Ungu adalah aksen uang; cyan sudah dipakai bukti.
- **Tombol "Terima" hanya hidup untuk pelanggan, dan alasannya tertulis.** Editor melihat tombol mati dengan keterangan "Hanya pelanggan yang bisa menerima penawaran." Tombol mati tanpa alasan adalah teka-teki, bukan antarmuka.
- **Satu halaman percakapan dipakai dua sisi.** Yang membedakan hanya `sisi` dan tombol yang dirender. Dua halaman terpisah untuk pelanggan dan editor cepat berbeda perilaku di satu tempat yang tidak dilihat siapa pun.
- **Banner bukti menyebut penyimpanan, bukan larangan.** Platform tidak memblokir nomor telepon atau tautan luar. Memblokir hanya membuat orang pindah lebih diam-diam, dan percakapan yang pindah ke WhatsApp menghilangkan satu-satunya bukti yang dimiliki platform.
- **Hitungan karakter muncul hanya di 200 karakter terakhir.** Angka yang selalu tampil membuat orang menulis lebih pendek dari yang perlu.
- **Enter mengirim, Shift+Enter membuat baris baru.** Kebiasaan yang sudah tertanam di semua aplikasi chat; membaliknya membuat orang mengirim pesan setengah jadi.
- **Panel tindakan order merender tombol yang berlaku saja, bukan menonaktifkan yang tidak.** Tombol mati di samping tombol hidup membuat orang menebak kenapa. Yang tidak berlaku disembunyikan sampai statusnya tiba.
- **"Konfirmasi pembayaran" didahului peringatan memeriksa mutasi.** Ini satu-satunya tombol di situs yang memindahkan uang sungguhan tanpa bukti platform. Peringatannya amber — warna menunggu — bukan merah, karena mengonfirmasi bukan perbuatan berbahaya.
- **Batal order hilang begitu bukti transfer diunggah.** Uang sudah keluar; batal di titik itu menyembunyikan transfer yang sudah terjadi. Jalurnya percakapan atau sengketa, bukan tombol yang membuat jejak uang menghilang.
- **Bukti transfer disimpan di disk privat, disajikan lewat controller.** Berkasnya memuat nama pengirim, bank, dan nominal. URL publik untuk berkas seperti ini adalah kebocoran yang menunggu ditemukan.
- **Ulasan hanya dalam 7 hari setelah selesai.** Tanpa batas waktu, order setahun lalu bisa dinilai hari ini dan seluruh angka kepercayaan kehilangan arti.
- **Rating dihitung ulang dari baris ulasan, bukan ditambah ke angka lama.** Angka lama bisa melenceng karena ulasan yang dihapus admin; rata-rata yang salah lebih buruk daripada tidak ada rata-rata.

## Gelombang 5 — verifikasi, sengketa, penangguhan

- **Penolakan verifikasi meminta alasan di tempat, bukan lewat modal.** Admin memutuskan sambil membaca profil; modal menutupi profil yang jadi dasar keputusannya. Alasan minimum 10 karakter karena "tidak" tanpa sebab tidak bisa ditindaklanjuti editor.
- **Keputusan sengketa memakai tiga pilihan bersanding, bukan menu tarik.** Tiga kemungkinan saja; menu tarik menyembunyikan dua di antaranya dan membuat admin membuka kontrol untuk melihat pilihannya.
- **Penanda "sedang disengketakan" amber, bukan merah.** Merah berarti bahaya yang harus dihentikan; ini keadaan yang sedang menunggu keputusan. Amber adalah warna menunggu di seluruh situs.
- **Tombol aksi order disembunyikan seluruhnya saat beku.** Server menolak setiap transisi; menampilkan tombol yang pasti gagal hanya menghasilkan galat yang membuat orang mengira situsnya rusak.
- **Penangguhan meminta alasan di panel bawah tabel, bukan modal.** Admin memilih dari baris yang terlihat; panel di bawah menjaga baris itu tetap di layar saat alasan ditulis.
- **Tombol berubah jadi "Pulihkan" pada akun yang sudah ditangguhkan.** Satu sel satu tindakan; dua tombol berdampingan membuat orang menebak mana yang berlaku.
- **Pengaturan dan audit di satu halaman.** Keduanya menjawab "siapa mengubah apa". Memisahkannya membuat orang mengubah nilai lalu pindah halaman untuk memeriksa jejaknya sendiri.
- **Tombol simpan pengaturan mati sampai nilainya berubah.** Tombol hidup yang menyimpan nilai yang sama menulis baris audit palsu — jejak yang berbohong tentang apa yang terjadi.
- **Alasan keputusan sengketa minimum 20 karakter, bukan 10.** Keputusan ini memindahkan uang dan status order; alasan yang terlalu pendek tidak bisa dipakai saat banding.
- **Hanya nilai pengaturan yang benar-benar dibaca kode yang di-seed.** Baris pengaturan yang tidak pernah dibaca siapa pun mengisi tabel dan menipu admin yang mengira mengubahnya berpengaruh.

## Tipe akun — pelanggan dan pembuat jasa

- **Niat akun dicatat saat mendaftar (`users.account_type`), bukan ditebak dari ada tidaknya profil jasa.** Tombol "Buka jasa" di dasbor pelanggan membuat orang mengira dirinya setengah terdaftar; yang ingin berjualan memakai tab "Saya pembuat jasa" di halaman daftar.
- **`role` dan `account_type` memikul beban berbeda.** `role` soal hak akses (user/admin/super_admin); `account_type` soal apa yang orang datang untuk lakukan. Menggabungkannya berarti setiap pelanggan membawa izin jual yang tidak pernah dipakai.
- **Dasbor pelanggan tidak memuat satu pun pintu menjadi editor.** Bukan sekadar menyembunyikan tombol: server menolak `POST /provider/profile` dengan 403 untuk akun pelanggan, supaya jalan pintas lewat API juga tertutup.
- **Ajakan di katalog publik mengantar ke `/daftar?peran=penyedia`, bukan ke `/penyedia/buka`.** Pengunjung yang belum punya akun tidak bisa "membuka jasa" — yang dia butuhkan adalah formulir daftar.
- **`accountType` hanya dua nilai sah; selain `provider` jatuh ke `customer`.** Masukan bebas tidak boleh membuka jalan menjadi editor, sama seperti `role` yang tidak pernah dibaca dari masukan.
- **Seeder menetapkan tipe dari kode akun, bukan dari isi tabel.** Idempoten tanpa membaca ulang hasilnya sendiri; akun yang sudah punya profil jasa tetap dicap pembuat jasa oleh migrasi.

## Sidebar — dua akun, dua bentuk

- **Satu kelompok menu, bukan dua.** Sebelumnya kelompok "Sebagai pelanggan" selalu dirender dan kelompok jasa ditambahkan di bawahnya, jadi akun pembuat jasa melihat lima menu sekaligus dan sidebar kedua jenis akun terlihat sama. Sekarang dipilih salah satu berdasarkan tipe akun.
- **Tipe akun datang dari sesi, bukan dari `role`.** `role` selalu `user` untuk pelanggan maupun pembuat jasa; memakainya untuk memilih menu membuat kedua sidebar identik.
- **Akun lama yang sudah punya profil jasa tetap dianggap penjual.** Tipe akun baru dicatat pada migrasi ini, jadi akun yang dibuat sebelumnya tidak boleh tiba-tiba kehilangan menunya.
- **"Percakapan" ada di kedua menu.** Penawaran dan negosiasi berjalan di thread yang sama untuk kedua pihak; menyembunyikannya dari penjual berarti dia tidak punya jalan membalas.
- **Kaki sidebar menyebut jenis akun.** Satu baris teks yang menjawab "kenapa menu saya berbeda" tanpa perlu membuka halaman pengaturan.
- **Staf tidak punya menu pelanggan.** Akun admin dan super admin tercatat `account_type=customer` dan tidak punya profil jasa, jadi aturan "satu kelompok menurut tipe akun" memberinya kelompok "Sebagai pelanggan" — menu yang bukan pekerjaannya, lengkap dengan Percakapan pelanggan. Gerbang staf memeriksa `role` lebih dulu: kalau `role` adalah `admin`/`super_admin`, hanya kelompok admin yang dirender. Ini satu-satunya tempat `role` dipakai untuk memilih menu, karena hanya staf yang punya `role` berbeda dari `user`.

## Tombol yang mengaku bisa, harus bisa

- **Tidak ada tombol mati di alur inti.** Sebelumnya "Terima" pada kotak penawaran dasbor pelanggan, "Konfirmasi"/"Tolak" pada order masuk, "Kirim hasil" pada antrean kerja, "Layanan baru", dan "Kategori baru" semuanya `disabled` dengan komentar "belum tersambung". Padahal API-nya sudah ada sejak Gelombang 4–5. Tombol mati bukan penanda jujur — ia janji yang tidak bisa ditepati, dan orang menekannya lalu menyimpulkan situsnya rusak.
- **Aksi yang butuh konteks diarahkan, bukan diduplikasi.** Konfirmasi pembayaran dan unggah hasil dikerjakan di `/order/{kode}` karena di sana bukti transfer dan berkas bisa diperiksa dalam satu alur. Tombol di dasbor menjadi tautan ke halaman itu, bukan formulir kedua yang perilakunya bisa menyimpang.
- **"Terima" penawaran langsung membentuk order.** Dasbor pelanggan memakai jalur API yang sama dengan halaman percakapan (`POST /offers/{kode}/accept`), lalu mengantar ke `/order/{kodeBaru}`. Dua jalur berbeda untuk aksi yang sama adalah cara paling cepat membuat perilaku bercabang.
- **Formulir layanan dan kategori hidup di halaman yang membutuhkannya.** Keduanya dibuka sebaris di atas daftar, bukan halaman terpisah: menambah layanan adalah pekerjaan yang dilakukan sambil melihat layanan yang sudah ada.
- **Layanan menempel di subkategori.** Formulir layanan hanya menawarkan kategori tingkat dua. Kalau belum ada subkategori, formulir bilang begitu dan menyuruh minta admin — bukan diam-diam gagal saat disimpan.

## Tombol Google — tampil sebagai penanda, bukan aksi

- **Tombol Google selalu tampil, dengan label "Segera" dan `disabled`.** Ini keputusan Operator: opsi login Google diperlihatkan sejak awal supaya orang tahu fitur itu akan ada, walaupun OAuth-nya belum dikonfigurasi di server. Label "Segera" membuat statusnya terbaca sebelum tombol ditekan, jadi tidak ada orang yang menekannya lalu menyimpulkan situsnya rusak.
- **Satu variabel mengubah statusnya.** Bila `VITE_GOOGLE_ENABLED=true` saat build, label "Segera" hilang, `disabled` lepas, dan `aria-label` berubah jadi "Masuk dengan Google". Tidak ada perubahan kode yang dibutuhkan — backend OAuth-nya sudah siap sejak Gelombang 2.
- **Pemisah "atau" selalu ada** di formulir masuk dan daftar, karena tombolnya selalu ada.
- **Aturan yang tetap berlaku:** tombol yang API-nya sudah siap tapi sengaja dimatikan harus punya alasan yang terbaca pengguna. "Segera" adalah alasan itu. Tanpa label, tombol mati hanya terlihat seperti cacat.
- **Data contoh hanya hidup di `DemoSeeder`.** Database lokal ikut dibersihkan dengan aturan yang sama seperti produksi: akun `@contoh.id` beserta layanan, portofolio, order, penawaran, pesan, dan pembayarannya dibuang; akun staf, akun uji milik operator, kategori, dan pengaturan disimpan. Katalog kosong lebih jujur daripada katalog berisi nama yang tidak pernah ada.
