import { Link } from 'react-router'
import {
  Clapperboard,
  Mail,
  Megaphone,
  Scissors,
  Smartphone,
  Sparkles,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react'
import { useKategori } from '@/lib/data'
import type { Category } from '@/types'

const ikonPeta: Record<string, LucideIcon> = {
  Megaphone,
  Sparkles,
  Smartphone,
  Scissors,
  Mail,
  Clapperboard,
}

/** Jumlah layanan induk = miliknya sendiri + semua anaknya. */
function jumlahLayanan(k: Category): number {
  const anak = k.children ?? []
  return anak.reduce((n, a) => n + (a.servicesCount ?? 0), 0) + (k.servicesCount ?? 0)
}

export function CategoryStrip() {
  const { data, isLoading } = useKategori()
  const induk = data ?? []

  return (
    <section id="jelajahi" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
            Kategori
          </p>
          <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
            Pilih jenis video yang mau dikerjakan
          </h2>
        </div>
        <Link
          to="/kategori"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-utama hover:underline dark:text-cyan"
        >
          Semua kategori
          <ArrowRight
            size={14}
            aria-hidden
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          aria-busy="true"
          aria-label="Memuat kategori"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="kaca h-[104px] animate-pulse p-4" />
          ))}
        </div>
      ) : induk.length === 0 ? (
        <p className="text-sm text-teks-kedua">
          Belum ada kategori yang dipasang. Pengelola situs perlu menambahkannya dulu.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {induk.map((k) => {
            const Ikon = ikonPeta[k.icon ?? ''] ?? Clapperboard
            const anak = (k.children ?? []).length

            return (
              <Link
                key={k.id}
                to={`/kategori/${k.slug}`}
                data-testid="kategori-induk"
                className="kaca kartu-angkat group flex flex-col gap-3 p-4"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-utama/10 text-utama-teks transition-colors duration-300 group-hover:bg-utama group-hover:text-white dark:bg-cyan/10 dark:text-cyan dark:group-hover:bg-cyan dark:group-hover:text-slate-950">
                  <Ikon size={16} aria-hidden />
                </span>

                <span className="text-sm leading-snug font-semibold text-teks">{k.name}</span>

                <span className="mono mt-auto text-[11px] text-teks-kedua">
                  {anak} sub · {jumlahLayanan(k)} jasa
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
