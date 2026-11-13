import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/useTheme'
import { cn } from '@/lib/cn'

interface Props {
  className?: string
}

/** Pil kaca dua ikon dengan kenop bergeser. */
export function ThemeToggle({ className }: Props) {
  const { tema, ganti } = useTheme()
  const gelap = tema === 'gelap'

  return (
    <button
      type="button"
      onClick={ganti}
      aria-label="Ganti tema"
      aria-pressed={gelap}
      title={gelap ? 'Mode terang' : 'Mode gelap'}
      className={cn(
        'relative inline-flex h-9 w-16 shrink-0 items-center rounded-full',
        'border border-kaca-garis bg-kaca/70 backdrop-blur-md',
        'transition-colors duration-300',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-1 h-7 w-7 rounded-full',
          'bg-utama shadow-[0_4px_10px_-2px_var(--utama-pendar)]',
          'dark:bg-cyan dark:shadow-[0_0_14px_var(--cyan-pendar)]',
          'transition-transform duration-250 ease-[var(--gerak)]',
          gelap ? 'translate-x-8' : 'translate-x-1',
        )}
      />
      <span className="relative z-10 flex w-full items-center justify-between px-2">
        <Sun
          size={14}
          aria-hidden
          className={cn(
            'transition-colors duration-300',
            gelap ? 'text-teks-samar' : 'text-white',
          )}
        />
        <Moon
          size={14}
          aria-hidden
          className={cn(
            'transition-colors duration-300',
            gelap ? 'text-slate-950' : 'text-teks-samar',
          )}
        />
      </span>
    </button>
  )
}
