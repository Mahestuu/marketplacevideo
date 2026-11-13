import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/lib/cn'

type Varian = 'utama' | 'kedua' | 'halus'
type Ukuran = 'sm' | 'md'

const varianKelas: Record<Varian, string> = {
  utama:
    'bg-utama text-white shadow-[0_10px_24px_-12px_var(--utama-pendar)] hover:-translate-y-0.5 hover:bg-utama-terang dark:bg-cyan dark:text-slate-950 dark:hover:bg-cyan-terang',
  kedua:
    'border border-kaca-garis bg-kaca/60 text-teks backdrop-blur-md hover:-translate-y-0.5 hover:border-utama/40',
  halus: 'text-teks-kedua hover:bg-teks/5 hover:text-teks',
}

const ukuranKelas: Record<Ukuran, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm sm:text-[15px]',
}

interface Props extends LinkProps {
  varian?: Varian
  ukuran?: Ukuran
  children: ReactNode
  className?: string
}

/** Tautan yang tampil persis seperti tombol — untuk navigasi, bukan aksi. */
export function ButtonLink({
  varian = 'utama',
  ukuran = 'md',
  className,
  children,
  ...sisa
}: Props) {
  return (
    <Link
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold',
        'transition-[transform,background-color,box-shadow,border-color] duration-300',
        varianKelas[varian],
        ukuranKelas[ukuran],
        className,
      )}
      {...sisa}
    >
      {children}
    </Link>
  )
}
