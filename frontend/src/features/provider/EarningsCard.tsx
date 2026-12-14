import type { OrderStatus } from '@/types'
import { formatRupiah } from '@/lib/format'
import { Wallet } from 'lucide-react'

/** Hanya tiga kolom yang dibutuhkan, supaya kartu ini bisa diuji tanpa Order penuh. */
export interface BarisPendapatan {
  id: number | string
  status: OrderStatus
  amountPaid: number
}

interface Props {
  data?: BarisPendapatan[]
  /** Angka dari server bila ada — sudah mengecualikan order yang dimenangkan pelanggan. */
  total?: number
}

/**
 * Pendapatan = pembayaran terkonfirmasi pada order yang tidak dibatalkan.
 *
 * Angka dari server (`ringkas.earnings`) selalu diutamakan. Server hanya
 * menghitung pembayaran terkonfirmasi pada order yang statusnya bukan
 * `dibatalkan` — dan sengketa yang dimenangkan pelanggan memindahkan order ke
 * `dibatalkan` lewat MesinOrder, jadi uang yang dikembalikan tidak terhitung.
 *
 * Hitungan lokal di bawah ini hanya jaring pengaman bila server tidak
 * mengirim angka; ia tidak bisa melihat keputusan sengketa.
 */
export function EarningsCard({ data, total: dariServer }: Props) {
  const daftar = data ?? []
  const total =
    dariServer ??
    daftar.filter((o) => o.status !== 'dibatalkan').reduce((jumlah, o) => jumlah + o.amountPaid, 0)

  return (
    <div
      data-testid="kartu-pendapatan"
      className="rounded-xl border border-kaca-garis bg-kaca/60 p-3.5 backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-teks-kedua">Pendapatan tercatat</p>
        <Wallet size={14} aria-hidden className="shrink-0 text-emerald-teks" />
      </div>

      {total === 0 ? (
        <p className="text-[12.5px] leading-snug font-semibold text-teks-kedua">
          Belum ada pendapatan tercatat
        </p>
      ) : (
        <p className="mono text-2xl leading-none font-bold text-teks">{formatRupiah(total)}</p>
      )}

      <p className="mt-1.5 text-[10px] text-teks-samar">
        dari {daftar.filter((o) => o.status !== 'dibatalkan' && o.amountPaid > 0).length} order dibayar
      </p>
    </div>
  )
}
