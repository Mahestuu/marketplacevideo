import { Check, X } from 'lucide-react'
import type { ProviderCard } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'

interface Props {
  data: ProviderCard[]
  batas?: number
}

export function VerificationQueue({ data, batas }: Props) {
  const daftar = batas !== undefined ? data.slice(0, batas) : data

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Tidak ada pengajuan menunggu"
        keterangan="Semua pengajuan verifikasi sudah diperiksa. Antrean baru akan muncul di sini."
      />
    )
  }

  return (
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

            {/* GELOMBANG 5: tombol ini belum tersambung ke API keputusan */}
            <div className="ml-auto flex gap-1.5">
              <button
                type="button"
                disabled
                aria-label={`Setujui verifikasi ${u.displayName}, belum aktif`}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks-kedua disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Check size={12} aria-hidden />
                Setujui
              </button>
              <button
                type="button"
                disabled
                aria-label={`Tolak verifikasi ${u.displayName}, belum aktif`}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-red-500/30 px-3 text-[11px] font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400"
              >
                <X size={12} aria-hidden />
                Tolak
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
