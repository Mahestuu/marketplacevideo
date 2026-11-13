import { Link } from 'react-router'
import { AlertTriangle, ArrowRight, Clock } from 'lucide-react'
import type { Order } from '@/types'
import { currentUser, getUser, orderAktif, orderUntuk } from '@/mocks'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'

interface Props {
  data?: Order[]
  /** Sisi mana yang dilihat. Penyedia melihat order masuk, pelanggan melihat ordernya sendiri. */
  sisi?: 'pelanggan' | 'penyedia'
}

const sudahLewat = (iso: string | null) =>
  iso !== null && new Date(iso).getTime() < Date.now()

export function ActiveOrders({ data, sisi = 'pelanggan' }: Props) {
  const sumber =
    data ??
    (sisi === 'pelanggan' ? orderAktif(currentUser.id) : orderUntuk(currentUser.id).filter(
      (o) => o.status !== 'selesai' && o.status !== 'dibatalkan',
    ))

  // Order terminal tidak pernah muncul di daftar berjalan, apa pun yang dikirim.
  const daftar = sumber.filter((o) => o.status !== 'selesai' && o.status !== 'dibatalkan')

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Belum ada order berjalan"
        keterangan={
          sisi === 'pelanggan'
            ? 'Order muncul di sini setelah penawaran diterima dan order dibuat.'
            : 'Order masuk muncul di sini setelah pelanggan menerima penawaran Anda.'
        }
        aksi={
          sisi === 'pelanggan' ? (
            <ButtonLink to="/kategori" varian="kedua" ukuran="sm">
              Cari pembuat video
            </ButtonLink>
          ) : undefined
        }
      />
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-kaca-garis">
      {daftar.map((o) => {
        const lawanId = sisi === 'pelanggan' ? o.providerId : o.customerId
        const lawan = getUser(lawanId)
        const namaLawan =
          lawan?.providerProfile?.displayName ?? lawan?.name ?? 'Pengguna'
        const terlambat = sudahLewat(o.deadlineAt)

        return (
          <li key={o.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start gap-2.5">
              <span className="mono mt-0.5 shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                {o.code}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-teks">{o.snapshot.title}</p>
                <p className="text-[11px] text-teks-kedua">
                  {sisi === 'pelanggan' ? 'dikerjakan' : 'dipesan'} oleh {namaLawan}
                </p>
              </div>
            </div>

            {/* Dua baris: status di atas, harga + tenggat + aksi di bawah.
                Di 375px harga dan badge hanya berjarak 8px, dan tombol Buka
                68px menumpuk harga — jadi keduanya dipisah baris. */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[38px]">
              <StatusBadge kind="order" value={o.status} />

              {terlambat && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber/12 px-2 py-0.5 text-[10px] font-semibold text-amber-teks ring-1 ring-amber/35 ring-inset">
                  <AlertTriangle size={10} aria-hidden />
                  Terlambat
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pl-[38px]">
              <span className="mono shrink-0 text-[11.5px] font-bold text-teks">
                {formatRupiah(o.price)}
              </span>

              {o.deadlineAt && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-[10.5px]',
                    terlambat ? 'text-amber-teks' : 'text-teks-samar',
                  )}
                >
                  <Clock size={10} aria-hidden />
                  {terlambat ? 'lewat' : 'tenggat'} {formatTanggal(o.deadlineAt)}
                </span>
              )}

              <Link
                to={`/order/${o.code}`}
                className="ml-auto inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks transition-colors hover:border-utama/40"
              >
                Buka
                <ArrowRight size={11} aria-hidden />
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}