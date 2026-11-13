import { AlertTriangle, Clock, Hourglass, ShieldCheck } from 'lucide-react'
import { mockDisputes, mockOrders, mockUsers } from '@/mocks'
import { cn } from '@/lib/cn'

const hariIni = () => new Date().toISOString().slice(0, 10)

export function OverviewCards() {
  // Angka dihitung dari data contoh, tidak ditulis mati.
  const orderHariIni = mockOrders.filter((o) => o.createdAt.slice(0, 10) === hariIni()).length
  const antreVerifikasi = mockUsers.filter(
    (u) => u.providerProfile?.verificationStatus === 'menunggu',
  ).length
  const sengketaTerbuka = mockDisputes.filter((d) => d.status !== 'ditutup').length
  const terlambat = mockOrders.filter(
    (o) =>
      o.deadlineAt !== null &&
      new Date(o.deadlineAt).getTime() < Date.now() &&
      o.status !== 'selesai' &&
      o.status !== 'dibatalkan',
  ).length

  const kartu = [
    {
      label: 'Order hari ini',
      nilai: orderHariIni,
      Ikon: Clock,
      nada: 'text-cyan-teks',
      catatan: 'dibuat sejak 00:00',
    },
    {
      label: 'Menunggu verifikasi',
      nilai: antreVerifikasi,
      Ikon: ShieldCheck,
      nada: 'text-cyan-teks',
      catatan: 'perlu diperiksa',
    },
    {
      label: 'Sengketa terbuka',
      nilai: sengketaTerbuka,
      Ikon: AlertTriangle,
      nada: 'text-amber-teks',
      catatan: 'belum diputuskan',
    },
    {
      label: 'Order terlambat',
      nilai: terlambat,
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
