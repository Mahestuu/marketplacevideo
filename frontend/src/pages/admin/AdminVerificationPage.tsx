import { ShellSesi } from '@/components/layout/ShellSesi'
import { Card } from '@/components/ui/Card'
import { VerificationQueue } from '@/features/admin/VerificationQueue'
import { useAntreanVerifikasi } from '@/lib/data'

export function AdminVerificationPage() {
  const { data = [], isLoading } = useAntreanVerifikasi()

  return (
    <ShellSesi judul="Verifikasi pembuat jasa" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-teks-kedua">
          Setiap pembuat jasa diperiksa sebelum penawarannya boleh diterima. Verifikasi
          diperiksa ulang saat penawaran diterima, bukan hanya saat pengajuan.
        </p>

        <Card className="p-4">
          {isLoading ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat antrean…
            </p>
          ) : (
            <VerificationQueue data={data} />
          )}
        </Card>

        <p className="text-[11px] text-teks-samar">
          Tombol setujui dan tolak belum tersambung. Aksi keputusan tersedia di Gelombang 5.
        </p>
      </div>
    </ShellSesi>
  )
}
