import { Link } from 'react-router'
import { useKategori } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ikonKategori } from '@/features/katalog/ikonKategori'

/**
 * Halaman /kategori — lima kategori induk.
 *
 * Angka jumlah subkategori ditampilkan apa adanya. Kalau nol, yang muncul
 * "Belum ada subkategori", bukan "0 subkategori" — nol terbaca sebagai
 * kegagalan, padahal itu keadaan sah.
 */
export function KategoriIndexPage() {
  const { data, isLoading, isError } = useKategori()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-teks md:text-3xl">Semua kategori</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-teks-kedua">
          Setiap kategori mengumpulkan editor yang biasa menggarap jenis video itu.
          Buka salah satunya untuk melihat siapa yang sedang menerima order.
        </p>
      </header>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}

      {isError && (
        <EmptyState
          judul="Kategori gagal dimuat"
          keterangan="Server tidak menjawab. Coba muat ulang halaman ini."
        />
      )}

      {data && data.length === 0 && (
        <EmptyState
          judul="Kategori masih kosong"
          keterangan="Belum ada yang dipasang di sini. Coba lagi nanti."
        />
      )}

      {data && data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((k) => {
            const Ikon = ikonKategori(k.icon)
            const jumlah = k.children?.length ?? 0

            return (
              <Link
                key={k.id}
                to={`/kategori/${k.slug}`}
                className="group rounded-2xl border border-kaca-garis bg-kaca/70 p-5 backdrop-blur-md transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-utama/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-utama/12 text-utama-teks">
                    <Ikon size={19} aria-hidden />
                  </span>
                  <p className="text-[15px] font-semibold text-teks">{k.name}</p>
                </div>

                <p className="mt-3 text-[13px] text-teks-kedua">
                  {jumlah > 0 ? `${jumlah} subkategori` : 'Belum ada subkategori'}
                </p>

                <p className="mt-1 text-[13px] text-teks-samar">
                  {k.servicesCount && k.servicesCount > 0
                    ? `${k.servicesCount} layanan`
                    : 'Belum ada layanan'}
                </p>
              </Link>
            )
          })}
        </div>
      )}

      <Card className="mt-10 flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[15px] font-semibold text-teks">Anda editor?</p>
          <p className="mt-1 text-sm text-teks-kedua">
            Buka profil, unggah contoh karya, lalu pasang jasa. Begitu aktif, Anda
            muncul di katalog.
          </p>
        </div>
        {/* Niat akun dicatat saat mendaftar, jadi ajakan ini mengantar ke
            formulir daftar tab pembuat jasa — bukan ke halaman buka jasa yang
            menuntut akun pembuat jasa lebih dulu. */}
        <Link
          to="/daftar?peran=penyedia"
          className="inline-flex min-h-10 items-center rounded-xl bg-utama px-4 text-sm font-semibold text-white transition-colors hover:bg-utama/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama dark:bg-cyan dark:text-slate-950"
        >
          Daftar sebagai editor
        </Link>
      </Card>
    </div>
  )
}
