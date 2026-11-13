import { cn } from '@/lib/cn'

interface Props {
  className?: string
  /** jumlah baris skeleton */
  baris?: number
}

export function Skeleton({ className, baris = 1 }: Props) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: baris }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'denyut h-4 rounded-md bg-teks/8',
            i === baris - 1 && baris > 1 && 'w-2/3',
            className,
          )}
        />
      ))}
    </div>
  )
}
