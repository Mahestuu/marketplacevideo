import { useState } from 'react'
import { Check, X } from 'lucide-react'
import type { ProviderCard } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useSetujuiVerifikasi, useTolakVerifikasi } from '@/lib/useAdmin'

interface Props {
  data: ProviderCard[]
  batas?: number
}

/**
 * Antrean verifikasi dengan keputusan langsung.
 *
 * Penolakan meminta alasan lebih dulu di tempat, bukan lewat jendela modal:
 * admin yang memutuskan biasanya sedang membaca profil, dan jendela modal
 * menutupi profil yang jadi dasar keputusannya.
 */
export function VerificationQueue({ data, batas }: Props) {
  const daftar = batas !== undefined ? data.slice(0, batas) : data

  const [menolak, setMenolak] = useState<number | null>(null)
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const setujui = useSetujuiVerifikasi()
  const tolak = useTolakVerifikasi()

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Tidak ada pengajuan menunggu"
        keterangan="Semua pengajuan verifikasi sudah diperiksa. Antrean baru akan muncul di sini."
      />
    )
  }

  return (
    <>
      {galat && (
        <p role="alert" className="mb-2 text-[11.5px] text-red-700 dark:text-red-400">
          {galat}
        </p>
      )}

      <ul className="flex flex-col divide-y divide-kaca-garis">
      {daftar.map((u) => (
        <li key={u.id} data-testid="baris-verifikasi" className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-start gap-2.5">
            <Avatar name={u.displayName} size="sm" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-teks">{u.displayName}</p>
              <p className="truncate text-[11px] text-teks-kedua">
                {u.city || 'kota belum diisi'} · {u.skills.slice(0, 2).join(', ') || 'keahlian belum diisi'}
              </p>
            </div>
          </div>

            {/* Badge dan aksi turun ke baris sendiri: badge "Menunggu verifikasi"
                selebar 178px tidak muat berdampingan dengan dua tombol di 375px. */}
            <div className="mt-2 flex flex-wrap items-center gap-2 pl-[42px]">
              <StatusBadge kind="verifikasi" value={u.verificationStatus} />

              <div className="ml-auto flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setujui.mutate(u.id)}
                  disabled={setujui.isPending || tolak.isPending}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-emerald-500/30 px-3 text-[11px] font-semibold text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:text-emerald-400"
                >
                  <Check size={12} aria-hidden />
                  {setujui.isPending ? 'Menyimpan…' : 'Setujui'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenolak(menolak === u.id ? null : u.id)
                    setAlasan('')
                    setGalat(null)
                  }}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-red-500/30 px-3 text-[11px] font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400"
                >
                  <X size={12} aria-hidden />
                  Tolak
                </button>
              </div>
            </div>

            {menolak === u.id && (
              <div className="mt-2 pl-[42px]">
                <label
                  htmlFor={`alasan-${u.id}`}
                  className="block text-[11px] font-semibold text-teks-kedua"
                >
                  Alasan penolakan
                </label>
                <textarea
                  id={`alasan-${u.id}`}
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  rows={2}
                  placeholder="Contoh: portofolio tidak bisa dibuka publik."
                  className="mt-1 w-full rounded-lg border border-kaca-garis bg-kaca px-2.5 py-2 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (alasan.trim().length < 10) {
                      setGalat(
                        'Tulis alasan minimal 10 karakter — editor berhak tahu apa yang perlu diperbaiki.',
                      )
                      return
                    }
                    setGalat(null)
                    tolak.mutate(
                      { id: u.id, note: alasan.trim() },
                      {
                        onSuccess: () => {
                          setMenolak(null)
                          setAlasan('')
                        },
                        onError: (e) =>
                          setGalat(e instanceof Error ? e.message : 'Penolakan gagal disimpan.'),
                      },
                    )
                  }}
                  disabled={tolak.isPending}
                  className="mt-1.5 inline-flex h-9 items-center rounded-lg bg-red-600 px-3 text-[11px] font-semibold text-white disabled:opacity-60"
                >
                  {tolak.isPending ? 'Menyimpan…' : 'Kirim penolakan'}
                </button>
              </div>
            )}
        </li>
      ))}
    </ul>
    </>
  )
}
