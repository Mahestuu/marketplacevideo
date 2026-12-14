import { Link, useParams } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { useKategoriInduk } from '@/lib/useKatalog'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

/**
 * Halaman /kategori/{induk} — subkategori dari satu kategori induk.
 *
 * Tingkat kedua hanya memilih jenis konten. Format video (short/long) dipilih
 * di tingkat ketiga, karena editor yang sama bisa mengerjakan keduanya.
 */
export function KategoriIndukPage() {
  const { induk } = useParams<{ induk: string }>()
  const { data, isLoading, isError } = useKategoriInduk(induk)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <nav aria-label="Remah roti" className="mb-4 flex items-center gap-1.5 text-[13px] text-teks-samar">
        <Link to="/kategori" className="hover:text-teks">
          Kategori
        </Link>
        <ChevronRight size={13} aria-hidden />
        <span className="text-teks-kedua">{data?.name ?? '…'}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-teks md:text-3xl">
          {isLoading ? 'Memuat…' : (data?.name ?? 'Kategori tidak ditemukan')}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-teks-kedua">
          Pilih satu jenis konten. Di dalamnya Anda bisa menyaring editor berdasarkan format video.
        </p>
      </header>

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      )}

      {isError && (
        <EmptyState
          judul="Kategori ini tidak ada"
          keterangan="Alamatnya mungkin salah ketik, atau kategorinya sudah ditutup."
          aksi={
            <Link to="/kategori" className="text-sm font-semibold text-utama-teks underline">
              Kembali ke semua kategori
            </Link>
          }
        />
      )}

      {data && (data.children?.length ?? 0) === 0 && (
        <EmptyState
          judul="Belum dipecah jadi subkategori"
          keterangan="Kategori ini masih satu kelompok besar. Belum ada pembagian yang lebih rinci."
          aksi={
            <Link to="/kategori" className="text-sm font-semibold text-utama-teks underline">
              Kembali ke semua kategori
            </Link>
          }
        />
      )}

      {data && (data.children?.length ?? 0) > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.children!.map((anak) => (
            <Link
              key={anak.id}
              to={`/kategori/${data.slug}/${anak.slug}`}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-kaca-garis bg-kaca/70 px-5 py-4 backdrop-blur-md transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-utama/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
            >
              <div>
                <p className="text-[15px] font-semibold text-teks">{anak.name}</p>
                <p className="mt-0.5 text-[13px] text-teks-samar">
                  {anak.servicesCount && anak.servicesCount > 0
                    ? `${anak.servicesCount} layanan`
                    : 'Belum ada layanan'}
                </p>
              </div>
              <ChevronRight
                size={16}
                aria-hidden
                className="shrink-0 text-teks-samar transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
