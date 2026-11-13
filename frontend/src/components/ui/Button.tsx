import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Varian = 'utama' | 'kedua' | 'halus' | 'bahaya'
type Ukuran = 'sm' | 'md'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: Varian
  ukuran?: Ukuran
  children: ReactNode
}

const varianKelas: Record<Varian, string> = {
  utama:
    'bg-utama text-white shadow-[0_10px_24px_-12px_var(--utama-pendar)] hover:-translate-y-0.5 hover:bg-utama-terang hover:shadow-[0_12px_24px_-6px_var(--utama-pendar)]',
  kedua:
    'border border-kaca-garis bg-kaca/60 text-teks backdrop-blur-md hover:-translate-y-0.5 hover:border-utama/40',
  halus: 'text-teks-kedua hover:bg-teks/5 hover:text-teks',
  bahaya: 'bg-red-600 text-white hover:bg-red-500 hover:-translate-y-0.5',
}

const ukuranKelas: Record<Ukuran, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm sm:text-[15px]',
}

export function Button({
  varian = 'utama',
  ukuran = 'md',
  className,
  children,
  ...sisa
}: Props) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold',
        'transition-[transform,background-color,box-shadow,border-color] duration-300',
        'disabled:pointer-events-none disabled:bg-teks/10 disabled:text-teks-samar disabled:shadow-none',
        varianKelas[varian],
        ukuranKelas[ukuran],
        className,
      )}
      {...sisa}
    >
      {children}
    </button>
  )
}
