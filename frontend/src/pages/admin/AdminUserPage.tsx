import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { currentAdmin, mockUsers } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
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

  const hasil = useMemo(() => {
    const q = cari.trim().toLowerCase()
    if (!q) return mockUsers
    return mockUsers.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    )
  }, [cari])

  return (
    <AppShell peran={currentAdmin.role} judul="Pengguna" user={currentAdmin}>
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
          {hasil.length === 0 ? (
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
                        {u.providerProfile ? (
                          <StatusBadge
                            kind="verifikasi"
                            value={u.providerProfile.verificationStatus}
                          />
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
          Menampilkan {hasil.length} dari {mockUsers.length} pengguna contoh. Aksi penangguhan
          tersedia di Gelombang 5.
        </p>
      </div>
    </AppShell>
  )
}
