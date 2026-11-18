import { Play } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Karya } from '@/types/katalog'

interface Props {
  karya: Karya[]
  className?: string
}

/** 480 → "8:00", 30 → "0:30". */
export function durasi(detik: number): string {
  const m = Math.floor(detik / 60)
  const s = detik % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Dinding karya — inti halaman profil editor.
 *
 * Setiap karya membuka tab baru: customer sedang menilai, bukan berpindah
 * dari situs. Kalau videonya membuka di tab yang sama, tombol kembali
 * membawa mereka keluar dari profil, bukan kembali ke dinding.
 */
export function DindingKarya({ karya, className }: Props) {
  if (karya.length === 0) {
    return (
      <div
        className={cn(
          'rounded-2xl border border-dashed border-teks/15 px-6 py-12 text-center',
          className,
        )}
      >
        <p className="text-[15px] font-semibold text-teks">Editor ini belum memasang karya.</p>
        <p className="mt-1 text-sm text-teks-kedua">
          Karya adalah cara editor menunjukkan hasil kerjanya. Tanpa karya, sulit menilai.
        </p>
      </div>
    )
  }

  return (
    <div className={cn('grid grid-cols-2 gap-3 md:grid-cols-3', className)}>
      {karya.map((k) => (
        <a
          key={k.id}
          href={k.videoUrl ?? '#'}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'group overflow-hidden rounded-xl border border-kaca-garis bg-kaca/60',
            'transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-utama/40',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama',
          )}
        >
          <div className="relative aspect-video w-full overflow-hidden bg-teks/8">
            {k.coverUrl ? (
              <img
                src={k.coverUrl}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div
                data-testid="karya-tanpa-sampul"
                className="flex h-full w-full items-center justify-center text-teks-samar"
              >
                <Play size={22} aria-hidden />
              </div>
            )}

            {k.durationSeconds !== null && (
              <span className="mono absolute right-1.5 bottom-1.5 rounded bg-slate-950/75 px-1.5 py-0.5 text-[11px] text-white">
                {durasi(k.durationSeconds)}
              </span>
            )}
          </div>

          <div className="p-2.5">
            <p className="line-clamp-2 text-[13px] leading-snug font-medium text-teks">{k.title}</p>
            <p className="mono mt-1 text-[11px] text-teks-samar uppercase">
              {k.format === 'short' ? 'Short' : 'Long'}
            </p>
          </div>
        </a>
      ))}
    </div>
  )
}
