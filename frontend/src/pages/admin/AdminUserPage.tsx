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

const labelPeran: Record<string, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
  user: 'Pengguna',
}

export function AdminUserPage() {
  const [cari, setCari] = useState('')
  // Pencarian dikerjakan server; kolom ini hanya menahan ketikan.
  const { data, isLoading } = usePengguna(cari.trim())
  const hasil = data?.data ?? []
  const total = data?.total ?? 0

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
                    {['Pengguna', 'Peran', 'Status akun', 'Verifikasi', 'Bergabung'].map((h) => (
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className="text-[11px] text-teks-samar">
          Menampilkan {hasil.length} dari {total} pengguna. Aksi penangguhan tersedia di
          Gelombang 5.
        </p>
      </div>
    </ShellSesi>
  )
}
