import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  judul: string
  keterangan: string
  aksi?: ReactNode
  ikon?: ReactNode
  className?: string
}

export function EmptyState({ judul, keterangan, aksi, ikon, className }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl',
        'border border-dashed border-teks/15 px-6 py-12 text-center',
        className,
      )}
    >
      {ikon && <div className="text-teks-samar">{ikon}</div>}
      <p className="text-[15px] font-semibold text-teks">{judul}</p>
      <p className="max-w-sm text-sm text-teks-kedua">{keterangan}</p>
      {aksi && (
        <div data-testid="empty-aksi" className="mt-2">
          {aksi}
        </div>
      )}
    </div>
  )
}
