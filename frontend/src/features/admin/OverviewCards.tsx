import { AlertTriangle, Clock, Hourglass, ShieldCheck } from 'lucide-react'
import { useRingkasanAdmin } from '@/lib/data'
import { cn } from '@/lib/cn'

/**
 * Angka di sini datang dari /admin/summary. Kalau permintaan gagal, kartu
 * menampilkan tanda hubung — bukan nol. Nol berarti "tidak ada", sedangkan
 * gagal berarti "tidak tahu"; menampilkan nol untuk keduanya adalah bohong.
 */
export function OverviewCards() {
  const { data, isLoading, isError } = useRingkasanAdmin()

  const nilaiAtau = (n: number | undefined) => {
    if (isLoading) return '·'
    if (isError || n === undefined) return '—'
    return String(n)
  }

  const kartu = [
    {
      label: 'Order berjalan',
      nilai: nilaiAtau(data?.activeOrders),
      Ikon: Clock,
      nada: 'text-cyan-teks',
      catatan: 'belum selesai',
    },
    {
      label: 'Menunggu verifikasi',
      nilai: nilaiAtau(data?.pendingVerifications),
      Ikon: ShieldCheck,
      nada: 'text-cyan-teks',
      catatan: 'perlu diperiksa',
    },
    {
      label: 'Sengketa terbuka',
      nilai: nilaiAtau(data?.openDisputes),
      Ikon: AlertTriangle,
      nada: 'text-amber-teks',
      catatan: 'belum diputuskan',
    },
    {
      label: 'Order terlambat',
      nilai: nilaiAtau(data?.lateOrders),
      Ikon: Hourglass,
      nada: 'text-amber-teks',
      catatan: 'lewat tenggat',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {kartu.map((k) => (
        <div
          key={k.label}
          data-testid="kartu-ringkasan"
          className="rounded-xl border border-kaca-garis bg-kaca/60 p-3.5 backdrop-blur-md"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-teks-kedua">{k.label}</p>
            <k.Ikon size={14} aria-hidden className={cn('shrink-0', k.nada)} />
          </div>
          <p className="mono text-2xl leading-none font-bold text-teks">{k.nilai}</p>
          <p className="mt-1.5 text-[10px] text-teks-samar">{k.catatan}</p>
        </div>
      ))}
    </div>
  )
}
