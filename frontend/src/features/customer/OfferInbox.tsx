import { Link } from 'react-router'
import { ArrowRight, Clock, MessageSquare } from 'lucide-react'
import type { Offer } from '@/types'
import { currentUser, getUser, penawaranTerkirim } from '@/mocks'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatRupiah, formatTanggal, formatRelatif } from '@/lib/format'

interface Props {
  data?: Offer[]
}

const sisaHari = (expiresAt: string) => {
  const selisih = new Date(expiresAt).getTime() - Date.now()
  return Math.ceil(selisih / 86_400_000)
}

export function OfferInbox({ data }: Props) {
  const daftar = data ?? penawaranTerkirim(currentUser.id)

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Tidak ada penawaran menunggu jawaban"
        keterangan="Penawaran yang dikirim pembuat jasa akan muncul di sini untuk Anda putuskan."
      />
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-kaca-garis">
      {daftar.map((o) => {
        const dari = getUser(o.createdBy)
        const nama = dari?.providerProfile?.displayName ?? dari?.name ?? 'Pembuat jasa'
        const hari = sisaHari(o.expiresAt)
        const hampir = hari <= 2

        return (
          <li key={o.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-teks">{nama}</p>
                <p className="text-[11px] text-teks-kedua">
                  {o.deliveryDays} hari kerja · {o.revisions} revisi
                </p>
              </div>
              <span className="mono shrink-0 text-[13px] font-bold text-teks">
                {formatRupiah(o.price)}
              </span>
            </div>

            <p className="mt-1.5 line-clamp-2 text-[11.5px] text-teks-kedua">{o.note}</p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={
                  hampir
                    ? 'inline-flex items-center gap-1 rounded-full bg-amber/12 px-2 py-0.5 text-[10px] font-semibold text-amber-teks ring-1 ring-amber/35 ring-inset'
                    : 'inline-flex items-center gap-1 rounded-full bg-teks/6 px-2 py-0.5 text-[10px] font-semibold text-teks-kedua ring-1 ring-kaca-garis ring-inset'
                }
              >
                <Clock size={10} aria-hidden />
                {hari > 0 ? `kedaluwarsa dalam ${hari} hari` : 'kedaluwarsa hari ini'}
              </span>

              <span className="mono text-[10px] text-teks-samar">
                dikirim {formatRelatif(o.createdAt)}
              </span>

              {/* GELOMBANG 4: tiga aksi di bawah belum tersambung ke API */}
              <div className="ml-auto flex gap-1.5">
                <Link
                  to={`/pesan/${o.conversationId.replace('cv-', 'C')}`}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks transition-colors hover:border-utama/40"
                >
                  <MessageSquare size={11} aria-hidden />
                  Tanya dulu
                </Link>
                <button
                  type="button"
                  disabled
                  aria-label="Terima penawaran, belum aktif"
                  className="inline-flex h-10 items-center gap-1 rounded-lg bg-utama/12 px-3 text-[11px] font-semibold text-utama disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan/12 dark:text-cyan"
                >
                  Terima
                  <ArrowRight size={11} aria-hidden />
                </button>
              </div>
            </div>

            <p className="mt-1 text-[10px] text-teks-samar">
              Kedaluwarsa {formatTanggal(o.expiresAt)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
