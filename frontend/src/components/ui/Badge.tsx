import type { ReactNode } from 'react'
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  CircleDashed,
  Clock,
  FileSearch,
} from 'lucide-react'
import { cn } from '@/lib/cn'

export type Tone = 'netral' | 'info' | 'sukses' | 'hati' | 'uang' | 'bahaya'

const toneKelas: Record<Tone, string> = {
  netral: 'bg-teks/8 text-netral-teks ring-teks/20',
  info: 'bg-cyan/12 text-cyan-teks ring-cyan/35',
  sukses: 'bg-emerald/12 text-emerald-teks ring-emerald/35',
  hati: 'bg-amber/14 text-amber-teks ring-amber/40',
  uang: 'bg-purple/12 text-purple-teks ring-purple/35',
  bahaya: 'bg-red-500/12 text-red-700 ring-red-500/35 dark:text-red-400',
}

const toneTitik: Record<Tone, string> = {
  netral: 'bg-netral-teks',
  info: 'bg-cyan',
  sukses: 'bg-emerald',
  hati: 'bg-amber',
  uang: 'bg-purple',
  bahaya: 'bg-red-500',
}

/**
 * Ikon per tone — pembeda bentuk, bukan hanya warna.
 * Pengguna buta warna tetap bisa membedakan status dari bentuk ikonnya.
 */
const toneIkon: Record<Tone, typeof Clock> = {
  netral: CircleDashed,
  info: Clock,
  sukses: CheckCircle2,
  hati: AlertTriangle,
  uang: FileSearch,
  bahaya: Ban,
}

interface Props {
  children: ReactNode
  tone?: Tone
  className?: string
  mono?: boolean
  /** titik penanda di depan label */
  titik?: boolean
  /** ikon di depan label — pembeda bentuk */
  ikon?: boolean
}

export function Badge({
  children,
  tone = 'netral',
  className,
  mono = false,
  titik = false,
  ikon = true,
}: Props) {
  const Ikon = toneIkon[tone]

  return (
    <span
      data-testid="badge"
      data-tone={tone}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1',
        'text-[11px] font-semibold tracking-[0.05em] uppercase ring-1 ring-inset',
        toneKelas[tone],
        mono && 'mono tracking-normal normal-case',
        className,
      )}
    >
      {ikon && <Ikon size={12} aria-hidden className="shrink-0" />}
      {titik && (
        <span
          aria-hidden
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', toneTitik[tone])}
        />
      )}
      {children}
    </span>
  )
}
