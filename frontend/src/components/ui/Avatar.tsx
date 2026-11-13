import { cn } from '@/lib/cn'

interface Props {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const ukuran: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
}

function inisial(nama: string): string {
  const bagian = nama.trim().split(/\s+/).slice(0, 2)
  return bagian.map((b) => b[0]?.toUpperCase() ?? '').join('')
}

export function Avatar({ src, name, size = 'md', className }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          'shrink-0 rounded-full object-cover ring-1 ring-kaca-garis',
          ukuran[size],
          className,
        )}
      />
    )
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        // text-utama-teks, bukan text-utama: aksen mentah di atas latar aksen 12%
        // hanya 4.37:1. Versi gelapnya 5.66:1.
        'bg-utama/12 text-utama-teks ring-1 ring-utama/25',
        'dark:bg-cyan/12 dark:text-cyan dark:ring-cyan/25',
        ukuran[size],
        className,
      )}
    >
      {inisial(name)}
    </span>
  )
}
