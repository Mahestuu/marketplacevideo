import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Dispute } from '@/types'
import { mockDisputes, getUser } from '@/mocks'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Dialog } from '@/components/ui/Dialog'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'

const labelKategori: Record<string, string> = {
  pembuat_jasa_hilang: 'Pembuat jasa hilang',
  bukti_tidak_dikonfirmasi: 'Bukti tidak dikonfirmasi',
  hasil_tidak_sesuai: 'Hasil tidak sesuai',
  pekerjaan_berhenti: 'Pekerjaan berhenti',
  tidak_pernah_diterima: 'Tidak pernah diterima',
}

const labelStatus: Record<string, string> = {
  terbuka: 'Terbuka',
  diperiksa: 'Diperiksa',
  ditutup: 'Ditutup',
}

interface Props {
  data?: Dispute[]
}

export function DisputeList({ data }: Props) {
  const daftar = data ?? mockDisputes
  const [dipilih, setDipilih] = useState<Dispute | null>(null)

  return (
    <>
      <ul className="flex flex-col divide-y divide-kaca-garis">
        {daftar.map((d) => {
          const pelapor = getUser(d.openedBy)

          return (
            <li key={d.id} className="py-3 first:pt-0">
              <div className="flex items-start gap-2.5">
                <span className="mono mt-0.5 shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                  {d.code}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-teks">
                    {labelKategori[d.category] ?? d.category}
                  </p>
                  <p className="text-[11px] text-teks-kedua">
                    {pelapor?.name ?? 'Pengguna'} · order {d.orderId}
                  </p>
                  <p className="mono text-[10px] text-teks-samar">
                    dibuka {formatTanggal(d.openedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-2 pl-[38px]">
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                    d.status === 'terbuka' && 'bg-amber/12 text-amber-teks ring-amber/35',
                    d.status === 'diperiksa' && 'bg-cyan/12 text-cyan-teks ring-cyan/35',
                    d.status === 'ditutup' && 'bg-emerald/12 text-emerald-teks ring-emerald/35',
                  )}
                >
                  {labelStatus[d.status]}
                </span>

                <button
                  type="button"
                  onClick={() => setDipilih(d)}
                  className="ml-auto inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks transition-colors hover:border-utama/40"
                >
                  Periksa
                  <ChevronRight size={12} aria-hidden />
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      <Dialog
        open={dipilih !== null}
        onClose={() => setDipilih(null)}
        judul={dipilih ? `Sengketa ${dipilih.code}` : 'Sengketa'}
      >
        {dipilih && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge kind="order" value="dibatalkan" />
              <span className="text-teks-samar">·</span>
              <span className="text-teks-kedua">
                {labelKategori[dipilih.category] ?? dipilih.category}
              </span>
            </div>

            <p className="leading-relaxed text-teks">{dipilih.body}</p>

            <dl className="mono flex flex-col gap-1.5 rounded-lg bg-teks/[0.03] p-3 text-[11px]">
              <div className="flex justify-between gap-3">
                <dt className="text-teks-samar">dibuka</dt>
                <dd className="text-teks-kedua">{formatTanggal(dipilih.openedAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-teks-samar">order</dt>
                <dd className="text-teks-kedua">{dipilih.orderId}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-teks-samar">lampiran</dt>
                <dd className="text-teks-kedua">{dipilih.attachmentNames.length} berkas</dd>
              </div>
            </dl>

            {dipilih.decisions.length > 0 && (
              <div className="rounded-lg border border-emerald/25 bg-emerald/[0.06] p-3">
                <p className="mb-1 text-[11px] font-semibold text-emerald-teks uppercase">
                  Keputusan
                </p>
                <p className="text-[12px] leading-relaxed text-teks">
                  {dipilih.decisions[dipilih.decisions.length - 1].note}
                </p>
              </div>
            )}

            {/* GELOMBANG 5: aksi keputusan belum tersambung */}
            <p className="text-[11px] text-teks-samar">
              Aksi keputusan tersedia di Gelombang 5. Sekarang hanya pratinjau.
            </p>
          </div>
        )}
      </Dialog>
    </>
  )
}
