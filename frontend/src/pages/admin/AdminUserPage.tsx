import { Search } from 'lucide-react'
import { useState } from 'react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { usePengguna } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatTanggal } from '@/lib/format'
import { useTangguhkanAkun, usePulihkanAkun } from '@/lib/useAdmin'

const labelPeran: Record<string, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
  user: 'Pengguna',
}

type BarisPengguna = NonNullable<ReturnType<typeof usePengguna>['data']>['data'][number]

export function AdminUserPage() {
  const [cari, setCari] = useState('')
  // Pencarian dikerjakan server; kolom ini hanya menahan ketikan.
  const { data, isLoading } = usePengguna(cari.trim())
  const hasil = data?.data ?? []
  const total = data?.total ?? 0

  const [tangguh, setTangguh] = useState<BarisPengguna | null>(null)
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const tangguhkan = useTangguhkanAkun()
  const pulihkan = usePulihkanAkun()

  return (
    <ShellSesi judul="Pengguna" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <div className="max-w-sm">
          <Input
            label="Cari pengguna"
            placeholder="Nama atau email"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            ikon={<Search size={13} aria-hidden />}
          />
        </div>

        <Card className="overflow-hidden p-0">
          {isLoading ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat pengguna…
            </p>
          ) : hasil.length === 0 ? (
            <div className="p-4">
              <EmptyState
                judul="Tidak ada yang cocok"
                keterangan="Coba kata kunci lain, atau kosongkan kolom pencarian."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-kaca-garis">
                    {['Pengguna', 'Peran', 'Status akun', 'Verifikasi', 'Bergabung', 'Tindakan'].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="px-3 py-2 text-[10px] font-semibold tracking-[0.04em] text-teks-samar uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hasil.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-kaca-garis transition-colors last:border-0 hover:bg-teks/[0.02]"
                    >
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Avatar name={u.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-teks">
                              {u.name}
                            </p>
                            <p className="truncate text-[10.5px] text-teks-samar">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[11.5px] text-teks-kedua">
                        {labelPeran[u.role] ?? u.role}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge kind="akun" value={u.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        {u.verificationStatus ? (
                          <StatusBadge kind="verifikasi" value={u.verificationStatus} />
                        ) : (
                          <span className="text-[11px] text-teks-samar">bukan penyedia</span>
                        )}
                      </td>
                      <td className="mono px-3 py-2.5 text-[10.5px] whitespace-nowrap text-teks-samar">
                        {formatTanggal(u.createdAt)}
                      </td>
                      <td className="px-3 py-2.5">
                        {u.role === 'user' &&
                          (u.status === 'ditangguhkan' ? (
                            <button
                              type="button"
                              onClick={() => pulihkan.mutate(u.id)}
                              disabled={pulihkan.isPending}
                              className="inline-flex h-8 items-center rounded-lg border border-emerald-500/30 px-2 text-[10.5px] font-semibold whitespace-nowrap text-emerald-700 disabled:opacity-60 dark:text-emerald-400"
                            >
                              Pulihkan
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setTangguh(u)}
                              className="inline-flex h-8 items-center rounded-lg border border-red-500/30 px-2 text-[10.5px] font-semibold whitespace-nowrap text-red-600 dark:text-red-400"
                            >
                              Tangguhkan
                            </button>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className="text-[11px] text-teks-samar">
          Menampilkan {hasil.length} dari {total} pengguna.
        </p>

        {/* Penangguhan meminta alasan di tempat, bukan lewat jendela modal:
            admin memutuskan sambil melihat baris penggunanya. */}
        {tangguh && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/[0.04] p-3">
            <p className="text-[12px] font-semibold text-teks">
              Tangguhkan {tangguh.name}?
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-teks-kedua">
              Layanan yang aktif disembunyikan dan order yang berjalan dibekukan. Tindakan ini
              masuk audit dan bisa dicabut lagi.
            </p>

            <label htmlFor="alasan-tangguh" className="mt-2 block text-[11px] font-semibold text-teks-kedua">
              Alasan
            </label>
            <textarea
              id="alasan-tangguh"
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              rows={2}
              placeholder="Contoh: tiga sengketa dalam 30 hari tanpa tanggapan."
              className="mt-1 w-full rounded-lg border border-kaca-garis bg-kaca px-2.5 py-2 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
            />

            {galat && (
              <p role="alert" className="mt-1 text-[11px] text-red-700 dark:text-red-400">
                {galat}
              </p>
            )}

            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (alasan.trim().length < 20) {
                    setGalat('Tulis minimal 20 karakter. Pemilik akun berhak tahu alasannya.')
                    return
                  }
                  setGalat(null)
                  tangguhkan.mutate(
                    { id: tangguh.id, reason: alasan.trim() },
                    {
                      onSuccess: () => {
                        setTangguh(null)
                        setAlasan('')
                      },
                      onError: (e) =>
                        setGalat(e instanceof Error ? e.message : 'Penangguhan gagal disimpan.'),
                    },
                  )
                }}
                disabled={tangguhkan.isPending}
                className="inline-flex h-9 items-center rounded-lg bg-red-600 px-3 text-[11px] font-semibold text-white disabled:opacity-60"
              >
                {tangguhkan.isPending ? 'Menyimpan…' : 'Tangguhkan akun'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTangguh(null)
                  setAlasan('')
                  setGalat(null)
                }}
                className="inline-flex h-9 items-center rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks-kedua"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {pulihkan.isPending && (
          <p role="status" className="text-[11px] text-teks-kedua">
            Memulihkan akun…
          </p>
        )}
      </div>
    </ShellSesi>
  )
}
