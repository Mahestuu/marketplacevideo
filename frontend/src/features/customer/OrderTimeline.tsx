import type { OrderEvent } from '@/types'
import { getUser } from '@/mocks'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatTanggal } from '@/lib/format'

interface Props {
  events: OrderEvent[]
}

/** Garis waktu vertikal. Naik berdasarkan waktu, bukan urutan array. */
export function OrderTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <p className="py-6 text-center text-[12px] text-teks-samar">Belum ada riwayat</p>
    )
  }

  const terurut = [...events].sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  return (
    <ol className="relative flex flex-col">
      {terurut.map((e, i) => {
        const pelaku = e.actorId ? getUser(e.actorId)?.name : null
        const terakhir = i === terurut.length - 1

        return (
          <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
            {/* garis penghubung */}
            {!terakhir && (
              <span
                aria-hidden
                className="absolute top-3 bottom-0 left-[5px] w-px bg-kaca-garis"
              />
            )}

            <span
              aria-hidden
              className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-utama ring-4 ring-utama/12 dark:bg-cyan dark:ring-cyan/12"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge kind="order" value={e.toStatus} />
                <span className="mono text-[10px] text-teks-samar">
                  {formatTanggal(e.createdAt)}
                </span>
              </div>

              <p data-testid="catatan-peristiwa" className="mt-1 text-[12px] text-teks">
                {e.note}
              </p>

              <p className="mt-0.5 text-[10.5px] text-teks-samar">
                oleh <span>{pelaku ?? 'Sistem'}</span>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
