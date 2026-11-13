import { Link } from 'react-router'
import { ArrowRight, Clock, Star } from 'lucide-react'
import { formatRupiah } from '@/lib/format'
import { useLayanan } from '@/lib/data'

export function FeaturedServices() {
  const { data, isLoading } = useLayanan({ sort: 'populer' })
  const layanan = (data ?? []).slice(0, 6)

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
            Layanan
          </p>
          <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
            Yang sedang ditawarkan
          </h2>
        </div>
        <Link
          to="/kategori"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-utama hover:underline dark:text-cyan"
        >
          Lihat semua
          <ArrowRight
            size={14}
            aria-hidden
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {isLoading ? (
        <div
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Memuat layanan"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="kaca h-56 animate-pulse" />
          ))}
        </div>
      ) : layanan.length === 0 ? (
        <p className="text-sm text-teks-kedua">
          Belum ada layanan aktif. Pembuat jasa yang sudah terverifikasi bisa menambahkannya.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {layanan.map((s) => {
            const penyedia = s.provider

            return (
              <Link
                key={s.id}
                to={`/layanan/${s.slug}`}
                className="kaca kartu-angkat flex flex-col overflow-hidden p-0"
              >
                {/* sampul — gradien karena belum ada gambar nyata */}
                <div className="relative h-28 overflow-hidden bg-gradient-to-br from-utama/20 via-purple/10 to-cyan/20 dark:from-cyan/12 dark:via-purple/10 dark:to-utama/15">
                  {/* Label di atas sampul berwarna acak: latar harus cukup gelap
                      supaya teks putih 9px lolos 4.5:1 di semua sampul. */}
                  <span className="mono absolute bottom-2 left-3 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[9px] tracking-wide text-white backdrop-blur-sm">
                    {s.category?.name ?? 'Layanan'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold text-teks">
                    {s.title}
                  </h3>

                  <p className="text-[11px] text-teks-kedua">
                    {penyedia?.displayName ?? 'Pembuat jasa'}
                    {penyedia?.verificationStatus === 'disetujui' && (
                      <span className="ml-1.5 text-cyan-teks">· terverifikasi</span>
                    )}
                  </p>

                  <div className="mt-auto flex items-end justify-between gap-2 border-t border-kaca-garis pt-2.5">
                    <div>
                      <p className="mono text-[13px] font-semibold text-teks">
                        {formatRupiah(s.priceFrom)}
                      </p>
                      <p className="text-[10px] text-teks-samar">mulai dari</p>
                    </div>

                    <div className="flex flex-col items-end gap-0.5 text-[10px] text-teks-kedua">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={10} aria-hidden />
                        {s.deliveryDays} hari
                      </span>
                      {(penyedia?.reviewCount ?? 0) === 0 ? (
                        <span className="text-teks-samar">Belum ada ulasan</span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Star size={10} aria-hidden className="text-amber" />
                          <span className="mono">{penyedia?.ratingAvg.toFixed(1)}</span>
                          <span className="text-teks-samar">({penyedia?.reviewCount})</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
