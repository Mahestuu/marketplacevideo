import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Dispute } from '@/types'
import { Dialog } from '@/components/ui/Dialog'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'
import { usePutuskanSengketa } from '@/lib/useAdmin'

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
  data: Dispute[]
}

export function DisputeList({ data }: Props) {
  const daftar = data
  const [dipilih, setDipilih] = useState<Dispute | null>(null)

  const putuskan = usePutuskanSengketa()
  const [putusan, setPutusan] = useState<'pelanggan' | 'penyedia' | 'damai'>('pelanggan')
  const [alasanPutusan, setAlasanPutusan] = useState('')
  const [galatPutusan, setGalatPutusan] = useState<string | null>(null)

  return (
    <>
      <ul className="flex flex-col divide-y divide-kaca-garis">
        {daftar.map((d) => {
          const pelapor = d.openedBy

          return (
            <li key={d.id} className="py-3 first:pt-0">
              <div className="flex items-start gap-2.5">
                <span className="mono mt-0.5 shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                  {d.code}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-teks">
                    {d.categoryLabel}
                  </p>
                  <p className="text-[11px] text-teks-kedua">
                    {pelapor?.name ?? 'Pengguna'} · order {d.orderCode ?? '—'}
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
              <span
                className={cn(
                  'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                  dipilih.status === 'terbuka' && 'bg-amber/12 text-amber-teks ring-amber/35',
                  dipilih.status === 'diperiksa' && 'bg-cyan/12 text-cyan-teks ring-cyan/35',
                  dipilih.status === 'ditutup' && 'bg-emerald/12 text-emerald-teks ring-emerald/35',
                )}
              >
                {labelStatus[dipilih.status]}
              </span>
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
                <dd className="text-teks-kedua">{dipilih.orderCode ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-teks-samar">lampiran</dt>
                <dd className="text-teks-kedua">{dipilih.attachments?.length ?? 0} berkas</dd>
              </div>
            </dl>

            {(dipilih.decisions?.length ?? 0) > 0 && (
              <div className="rounded-lg border border-emerald/25 bg-emerald/[0.06] p-3">
                <p className="mb-1 text-[11px] font-semibold text-emerald-teks uppercase">
                  Keputusan
                </p>
                <p className="text-[12px] leading-relaxed text-teks">
                  {dipilih.decisions?.[dipilih.decisions.length - 1]?.note}
                </p>
              </div>
            )}

            {/* Keputusan admin: tiga pilihan, satu alasan. `damai` membiarkan
                order di statusnya: kedua pihak sepakat menyelesaikan sendiri,
                jadi tidak ada yang perlu dipindahkan. */}
            {dipilih.status !== 'ditutup' && (
              <div className="rounded-lg border border-kaca-garis p-3">
                <p className="mb-2 text-[11px] font-semibold text-teks-kedua uppercase">
                  Putuskan sengketa
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(['pelanggan', 'penyedia', 'damai'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPutusan(p)}
                      className={cn(
                        'inline-flex h-9 items-center rounded-lg border px-2.5 text-[11px] font-semibold capitalize',
                        putusan === p
                          ? 'border-utama bg-utama/10 text-utama-teks'
                          : 'border-kaca-garis text-teks-kedua',
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <label
                  htmlFor="alasan-putusan"
                  className="mt-2 block text-[11px] font-semibold text-teks-kedua"
                >
                  Alasan keputusan
                </label>
                <textarea
                  id="alasan-putusan"
                  value={alasanPutusan}
                  onChange={(e) => setAlasanPutusan(e.target.value)}
                  rows={3}
                  placeholder="Sebutkan bukti mana yang jadi dasar. Keputusan ini akan dibaca lagi kalau ada banding."
                  className="mt-1 w-full rounded-lg border border-kaca-garis bg-kaca px-2.5 py-2 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
                />

                {galatPutusan && (
                  <p role="alert" className="mt-1 text-[11px] text-red-700 dark:text-red-400">
                    {galatPutusan}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (alasanPutusan.trim().length < 20) {
                      setGalatPutusan(
                        'Tulis minimal 20 karakter. Keputusan tanpa alasan tidak bisa ditinjau ulang.',
                      )
                      return
                    }
                    setGalatPutusan(null)
                    putuskan.mutate(
                      { code: dipilih.code, decision: putusan, note: alasanPutusan.trim() },
                      {
                        onSuccess: () => {
                          setDipilih(null)
                          setAlasanPutusan('')
                        },
                        onError: (e) =>
                          setGalatPutusan(
                            e instanceof Error ? e.message : 'Keputusan gagal disimpan.',
                          ),
                      },
                    )
                  }}
                  disabled={putuskan.isPending}
                  className="mt-2 inline-flex h-9 items-center rounded-lg bg-utama px-3 text-[11px] font-semibold text-white disabled:opacity-60 dark:bg-cyan dark:text-slate-950"
                >
                  {putuskan.isPending ? 'Menyimpan…' : 'Simpan keputusan'}
                </button>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  )
}
