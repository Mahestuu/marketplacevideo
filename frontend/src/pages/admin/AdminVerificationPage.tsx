import { currentAdmin } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { VerificationQueue } from '@/features/admin/VerificationQueue'

export function AdminVerificationPage() {
  return (
    <AppShell peran={currentAdmin.role} judul="Verifikasi pembuat jasa" user={currentAdmin}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-teks-kedua">
          Setiap pembuat jasa diperiksa sebelum penawarannya boleh diterima. Verifikasi
          diperiksa ulang saat penawaran diterima, bukan hanya saat pengajuan.
        </p>

        <Card className="p-4">
          <VerificationQueue />
        </Card>

        <p className="text-[11px] text-teks-samar">
          Tombol setujui dan tolak belum tersambung. Aksi keputusan tersedia di Gelombang 5.
        </p>
      </div>
    </AppShell>
  )
}
