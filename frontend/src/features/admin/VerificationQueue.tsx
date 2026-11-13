import { Check, X } from 'lucide-react'
import type { User } from '@/types'
import { mockUsers } from '@/mocks'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'

interface Props {
  data?: User[]
  batas?: number
}

export function VerificationQueue({ data, batas }: Props) {
  const sumber =
    data ??
    mockUsers.filter((u) => u.providerProfile?.verificationStatus === 'menunggu')

  const daftar = batas ? sumber.slice(0, batas) : sumber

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
            <Avatar name={u.providerProfile?.displayName ?? u.name} size="sm" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-teks">
                {u.providerProfile?.displayName ?? u.name}
              </p>
              <p className="truncate text-[11px] text-teks-kedua">
                {u.email} · {u.providerProfile?.city ?? 'kota belum diisi'}
              </p>
            </div>
          </div>

          {/* Badge dan aksi turun ke baris sendiri: badge "Menunggu verifikasi"
              selebar 178px tidak muat berdampingan dengan dua tombol di 375px. */}
          <div className="mt-2 flex flex-wrap items-center gap-2 pl-[42px]">
            <StatusBadge
              kind="verifikasi"
              value={u.providerProfile?.verificationStatus ?? 'belum'}
            />

            {/* GELOMBANG 5: tombol ini belum tersambung ke API keputusan */}
            <div className="ml-auto flex gap-1.5">
              <button
                type="button"
                disabled
                aria-label={`Setujui verifikasi ${u.name}, belum aktif`}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks-kedua disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Check size={12} aria-hidden />
                Setujui
              </button>
              <button
                type="button"
                disabled
                aria-label={`Tolak verifikasi ${u.name}, belum aktif`}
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
