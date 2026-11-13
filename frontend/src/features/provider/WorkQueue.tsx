import { Clock, Upload } from 'lucide-react'
import type { Order } from '@/types'
import { currentProvider, getUser, orderUntuk } from '@/mocks'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'

interface Props {
  data?: Order[]
}

const sudahLewat = (iso: string | null) =>
  iso !== null && new Date(iso).getTime() < Date.now()

/** Order yang sedang dikerjakan penyedia: dikerjakan, revisi, menunggu tinjauan. */
export function WorkQueue({ data }: Props) {
  const sumber = data ?? orderUntuk(currentProvider.id)
  const daftar = sumber.filter(
    (o) =>
      o.status === 'dikerjakan' ||
      o.status === 'revisi' ||
      o.status === 'menunggu_tinjauan',
  )

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Tidak ada pekerjaan berjalan"
        keterangan="Order yang sudah dikonfirmasi pembayarannya muncul di sini."
      />
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-kaca-garis">
      {daftar.map((o) => {
        const pelanggan = getUser(o.customerId)
        const telat = sudahLewat(o.deadlineAt)

        return (
          <li key={o.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start gap-2.5">
              <span className="mono mt-0.5 shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                {o.code}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-teks">{o.snapshot.title}</p>
                <p className="text-[11px] text-teks-kedua">
                  untuk {pelanggan?.name ?? 'Pelanggan'}
                </p>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[38px]">
              <StatusBadge kind="order" value={o.status} />

              {o.deadlineAt && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-[10.5px]',
                    telat ? 'font-semibold text-amber-teks' : 'text-teks-samar',
                  )}
                >
                  <Clock size={10} aria-hidden />
                  {telat ? 'lewat' : 'tenggat'} {formatTanggal(o.deadlineAt)}
                </span>
              )}

              <span className="mono text-[10.5px] text-teks-samar">
                revisi {o.revisionUsed}/{o.revisionLimit}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pl-[38px]">
              <span className="mono shrink-0 text-[11.5px] font-bold text-teks">
                {formatRupiah(o.price)}
              </span>

              {/* GELOMBANG 4: unggah hasil kerja belum tersambung */}
              <button
                type="button"
                disabled
                aria-label={`Kirim hasil order ${o.code}, belum aktif`}
                className="ml-auto inline-flex h-10 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Upload size={11} aria-hidden />
                Kirim hasil
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
