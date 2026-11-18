import { cn } from '@/lib/cn'
import type { FormatVideo } from '@/types/katalog'

export type NilaiTab = 'semua' | 'short' | 'long'

interface Props {
  nilai: NilaiTab
  onUbah: (v: NilaiTab) => void
  /** Format yang benar-benar punya isi. Tab tanpa isi tidak dirender. */
  tersedia: Array<'short' | 'long'>
  className?: string
}

const LABEL: Record<NilaiTab, string> = {
  semua: 'Semua',
  short: 'Short Video',
  long: 'Long Video',
}

/**
 * Tab tingkat ketiga: setelah kategori induk dan subkategori, format video
 * memisahkan editor reels/TikTok dari editor podcast/dokumenter.
 *
 * Tab yang tidak punya isi tidak dirender — tab kosong yang bisa ditekan
 * adalah janji palsu.
 */
export function TabFormat({ nilai, onUbah, tersedia, className }: Props) {
  const daftar: NilaiTab[] = ['semua', ...tersedia]

  return (
    <div
      role="tablist"
      aria-label="Format video"
      className={cn(
        'inline-flex flex-wrap gap-1 rounded-full border border-kaca-garis bg-kaca/60 p-1 backdrop-blur-md',
        className,
      )}
    >
      {daftar.map((v) => {
        const aktif = v === nilai
        return (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={aktif}
            onClick={() => onUbah(v)}
            className={cn(
              'min-h-10 rounded-full px-3.5 text-sm font-medium transition-colors duration-200',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama',
              aktif
                ? 'bg-utama text-white dark:bg-cyan dark:text-slate-950'
                : 'text-teks-kedua hover:text-teks',
            )}
          >
            {LABEL[v]}
          </button>
        )
      })}
    </div>
  )
}

/** Format yang ada isinya, dari daftar karya atau layanan. */
export function formatTersedia(daftar: Array<{ format: FormatVideo }>): Array<'short' | 'long'> {
  const ada = new Set<'short' | 'long'>()
  for (const d of daftar) {
    if (d.format === 'short' || d.format === 'keduanya') ada.add('short')
    if (d.format === 'long' || d.format === 'keduanya') ada.add('long')
  }
  return (['short', 'long'] as const).filter((f) => ada.has(f))
}
