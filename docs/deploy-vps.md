# Deploy — VPS Sumopod `43.173.37.163`

**VPS bernama `shortvideo`.** Situs hidup di `https://shortvideo.web.id`. Domain `vidara.biz.id` sudah
didaftarkan di nginx tetapi DNS-nya masih menunjuk IP instance lama
(`43.128.118.55`), jadi belum membuka apa pun.

Catatan ini ditulis setelah deploy nyata, bukan rencana. Angka di bawah adalah
keadaan server saat deploy, bukan target.

## Akses

```bash
ssh shortvideo        # alias di ~/.ssh/config, user ubuntu, key id_ed25519_sumopod
```

Alias `sumopod` masih menunjuk instance lama `43.128.118.55` (mati) dan sengaja
tidak diubah supaya tetap bisa dipakai bila instance itu hidup lagi.

Sandia database root VPS disimpan di `~/.dbpass` (mode 600) di server, bukan di
repo. Sandi akun `ubuntu` diberikan lewat chat saat deploy dan tidak dicatat di
sini.

## Keadaan server

| Komponen | Versi |
|---|---|
| OS | Ubuntu 26.04 LTS (`VM-8-117-ubuntu`) |
| PHP | 8.5.4 (fpm + cli), ekstensi mysql/mbstring/xml/curl/zip/gd/intl/bcmath/sqlite3 |
| nginx | 1.28.3 |
| MariaDB | 11.8.6 |
| Composer | 2.9.5 |
| RAM / disk | 1,9 GB / 39 GB (terpakai 6,8 GB) |

IP privat `10.11.8.117`.

## Letak berkas

| Hal | Letak |
|---|---|
| Aplikasi | `/var/www/shortvideo` (bukan `/home/ubuntu/app` — lihat catatan izin) |
| Repo asal | `~/app` (klon; sumber `rsync` ke `/var/www/shortvideo`) |
| nginx conf | `/etc/nginx/sites-available/shortvideo` |
| Log | `/var/www/shortvideo/storage/logs/laravel.log` |
| Database | `videomarket`, user `vidara` (nama DB lama; sengaja tidak diubah agar kredensial yang sudah ada tetap jalan) |
| SPA | `/var/www/shortvideo/public/app/` (hasil build lokal, diunggah sebagai tar) |

`/home/ubuntu` bermode 750, jadi `www-data` tidak bisa menembusnya. Itu sebabnya
aplikasi tidak diletakkan di bawah home. Kalau memindahkan lagi, ingat hal ini.

## Langkah deploy ulang

```bash
# dari lokal
cd /c/laragon/www/videomarket
git push origin main
cd frontend && npx vite build          # hasil ke ../public/app
cd .. && tar -czf /tmp/app-build.tgz -C public app
scp /tmp/app-build.tgz shortvideo:/tmp/

# di server
ssh shortvideo
cd ~/app && git pull
sudo rsync -a --delete ~/app/ /var/www/shortvideo/ --exclude .env --exclude storage
sudo rm -rf /var/www/shortvideo/public/app && sudo tar -xzf /tmp/app-build.tgz -C /var/www/shortvideo/public/
cd /var/www/shortvideo
php artisan migrate --force
php artisan config:cache && php artisan route:cache
sudo chown -R ubuntu:www-data storage bootstrap/cache
```

`rsync` mengecualikan `.env` dan `storage` supaya kunci aplikasi dan berkas
unggahan tidak tertimpa.

## Konfigurasi `.env` produksi

```
APP_ENV=production
APP_DEBUG=false
APP_URL=http://43.173.37.163
DB_CONNECTION=mysql
DB_DATABASE=videomarket
DB_USERNAME=vidara
SESSION_DRIVER=database
SESSION_DOMAIN=          # kosong
SANCTUM_STATEFUL_DOMAINS=shortvideo.web.id,www.shortvideo.web.id,43.173.37.163
```

`SESSION_DOMAIN` sengaja kosong: cookie ber-domain `localhost` dibuang browser
saat halaman dibuka dari host lain. Aturan yang sama berlaku setelah domain
dipasang.

## Domain dan HTTPS

Domain produksi **`shortvideo.web.id`**, dikelola di Sumopod. Zona awalnya kosong
(`Query refused` dari `ns1.sumopod.com`) meski delegasi di `web.id` sudah
mengarah ke sana — A record `@` dibuat lewat dasbor Sumopod → Domains →
DNS Management.

| Record | Nilai | Status |
|---|---|---|
| A `@` | 43.173.37.163 | aktif, resolve |
| A `www` | 43.173.37.163 | **belum dibuat** |

Sertifikat Let's Encrypt terbit 11 Des 2026, berlaku sampai 11 Mar 2027,
perpanjangan otomatis lewat timer certbot:

```bash
sudo certbot --nginx -d shortvideo.web.id --non-interactive --agree-tos \
  --register-unsafely-without-email --redirect
```

`http://` dialihkan `301` ke `https://`.

## Batas unggah

`/etc/php/8.5/fpm/php.ini`: `upload_max_filesize = 100M`, `post_max_size = 110M`,
`memory_limit = 256M`, `max_execution_time = 120`. `client_max_body_size 110M`
di nginx. Diverifikasi lewat `ini_get()` dari FPM, bukan dari CLI — CLI punya
`php.ini` sendiri dan akan menampilkan angka lama.

## Scheduler

Empat pekerjaan harian lewat cron `ubuntu`:

```
* * * * * cd /var/www/shortvideo && php artisan schedule:run
```

Isi jadwal: `penawaran:kedaluwarsa`, `order:selesaikan-terlantar`,
`percakapan:arsipkan`, `order:eskalasi-pembayaran`.

## Rute publik vs terkunci

`routes/web.php` mengunci `/dashboard`, `/admin`, `/pesan`, `/order/*`, dan lima
sub-rute dasbor penyedia (`dashboard`, `layanan`, `portofolio`, `buka`,
`verifikasi`).

`/penyedia/{username}` **publik** — itu profil editor, pusat situs, dibuka calon
pelanggan yang belum punya akun. Mengunci seluruh awalan `/penyedia` membuat
setiap profil 302 ke halaman masuk dan mematikan katalog.

## Yang belum selesai

- **A record `www` belum ada.** `www.shortvideo.web.id` gagal resolve. Buat A
  record `www` → `43.173.37.163` di dasbor Sumopod, lalu
  `certbot --nginx -d www.shortvideo.web.id` supaya sertifikatnya mencakup
  keduanya.
- **DNS `vidara.biz.id` masih menunjuk `43.128.118.55`** (instance lama yang
  mati). `server_name` untuk domain itu sudah terpasang, jadi cukup arahkan A
  record ke `43.173.37.163` lalu terbitkan sertifikatnya.
- Belum ada backup otomatis database.
- Belum ada `queue:work` sebagai service — antrean memakai driver `database`,
  dan saat ini tidak ada job yang butuh worker.

## Deploy ulang (diverifikasi 11 Des 2026)

Urutan yang benar-benar dijalankan, bukan usulan:

```bash
ssh shortvideo
cd /var/www/shortvideo
sudo -u ubuntu git fetch -q origin main
sudo -u ubuntu git reset -q --hard origin/main
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:clear && php artisan route:clear && php artisan view:clear
php artisan config:cache && php artisan route:cache && php artisan view:cache
sudo chown -R ubuntu:www-data storage bootstrap/cache public/app
sudo chmod -R 775 storage bootstrap/cache && sudo chmod -R g+rX public/app
```

`git reset --hard` dipakai, bukan `pull`, karena berkas `.gitignore` di
`storage/` dan `bootstrap/cache/` selalu tampak berubah setelah Laravel menulis
ke sana — `pull` akan menolak jalan. `.env` dan `storage/` tidak ikut kembali
karena keduanya di-gitignore.

Setelah deploy, periksa:

```bash
curl -s https://shortvideo.web.id/api/v1/health     # {"status":"ok","database":"ok"}
curl -sI https://shortvideo.web.id/ | head -1       # HTTP/1.1 200 OK
curl -so /dev/null -w '%{http_code}' https://shortvideo.web.id/dashboard  # 302
```

## Kebijakan data: produksi vs demo

Database produksi tidak boleh berisi data karangan. Situs sudah dipakai
pendaftar sungguhan, dan satu editor palsu di katalog berarti satu janji yang
tidak bisa ditepati.

**`DatabaseSeeder`** (dipakai `db:seed` biasa) hanya menanam yang bukan data
orang:

- 2 akun staf (`sari@` super admin, `dimas@` admin) — **tanpa sandi**; sandi
  diisi operator lewat `php artisan staf:sandi`
- 15 kategori (5 induk + 10 anak)
- 6 pengaturan sistem

**`DemoSeeder`** (lokal saja) menanam akun `@contoh.id`, layanan, portofolio,
order, penawaran, pesan, pembayaran, dan sengketa palsu:

```bash
php artisan db:seed --class=DemoSeeder   # JANGAN di produksi
```

Tes `SeederProduksiTest` mengunci aturan ini: jumlah pengguna harus 2, tidak
boleh ada `@contoh.id`, tidak boleh ada layanan/order, dan staf tidak boleh
punya sandi tertanam.

### Membersihkan database yang sudah terlanjur terisi

Yang dipertahankan: akun staf, akun pendaftar asli, profil jasa mereka,
portofolio mereka, percakapan antar-akun asli, pohon kategori, pengaturan.

Yang dibuang: akun `@contoh.id` beserta profil, layanan, portofolio, order,
penawaran, pesan, pembayaran, sengketa, dan percakapan yang salah satu sisinya
akun contoh.

Cadangkan dulu:

```bash
mysqldump videomarket | gzip > ~/backup/sebelum-bersih-$(date +%F-%H%M).sql.gz
```
