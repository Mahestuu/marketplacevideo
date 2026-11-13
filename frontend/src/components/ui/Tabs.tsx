import { cn } from '@/lib/cn'

export interface TabItem {
  value: string
  label: string
  hitung?: number
}

interface Props {
  items: TabItem[]
  aktif: string
  onChange: (value: string) => void
  className?: string
}

export function Tabs({ items, aktif, onChange, className }: Props) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex flex-wrap gap-1 rounded-full border border-kaca-garis bg-kaca/60 p-1 backdrop-blur-md',
        className,
      )}
    >
      {items.map((it) => {
        const terpilih = it.value === aktif
        return (
          <button
            key={it.value}
            role="tab"
            type="button"
            aria-selected={terpilih}
            onClick={() => onChange(it.value)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200',
              terpilih
                ? 'bg-utama text-white dark:bg-cyan dark:text-slate-950'
                : 'text-teks-kedua hover:text-teks',
            )}
          >
            {it.label}
            {typeof it.hitung === 'number' && (
              <span className="mono ml-1.5 text-[11px] opacity-70">{it.hitung}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
