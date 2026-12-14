import { Link } from 'react-router'
import { AlertTriangle, Check, X } from 'lucide-react'
import type { Order } from '@/types'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatRupiah, formatTanggal } from '@/lib/format'

interface Props {
  data: Order[]
}

const BATAS_KONFIRMASI_HARI = 3

const lewatBatas = (createdAt: string) =>
  Date.now() - new Date(createdAt).getTime() > BATAS_KONFIRMASI_HARI * 86_400_000

/** Order yang menunggu tindakan penyedia: konfirmasi pembayaran atau penolakan. */
export function IncomingRequests({ data }: Props) {
  const daftar = data.filter(
    (o) => o.status === 'menunggu_pembayaran' || o.status === 'menunggu_konfirmasi',
  )

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Belum ada permintaan baru"
        keterangan="Order baru muncul di sini begitu pelanggan menyetujui penawaran Anda."
      />
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-kaca-garis">
      {daftar.map((o) => {
        const pelanggan = o.customer
        const telat = lewatBatas(o.createdAt)

        return (
          <li key={o.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start gap-2.5">
              <span className="mono mt-0.5 shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                {o.code}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-teks">{o.title ?? o.snapshot.title}</p>
                <p className="text-[11px] text-teks-kedua">
                  dari {pelanggan?.name ?? 'Pelanggan'} · dibuat {formatTanggal(o.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[38px]">
              <StatusBadge kind="order" value={o.status} />
              {telat && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber/12 px-2 py-0.5 text-[10px] font-semibold text-amber-teks ring-1 ring-amber/35 ring-inset">
                  <AlertTriangle size={10} aria-hidden />
                  Sudah lewat batas konfirmasi
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pl-[38px]">
              <span className="mono shrink-0 text-[11.5px] font-bold text-teks">
                {formatRupiah(o.price)}
              </span>

              {/* Aksi dikerjakan di halaman order: di sana bukti transfer bisa
                  diperiksa lebih dulu. Tombol di dasbor hanya membuka jalannya —
                  sebelumnya tombol ini mati dan tidak memberi tahu apa pun. */}
              <div className="ml-auto flex gap-1.5">
                <Link
                  to={`/order/${o.code}`}
                  aria-label={`Konfirmasi pembayaran order ${o.code}`}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-emerald/35 px-3 text-[11px] font-semibold text-emerald-teks transition-colors hover:bg-emerald/10"
                >
                  <Check size={12} aria-hidden />
                  Konfirmasi
                </Link>
                <Link
                  to={`/order/${o.code}`}
                  aria-label={`Tolak order ${o.code}`}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-red-500/30 px-3 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  <X size={12} aria-hidden />
                  Tolak
                </Link>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
