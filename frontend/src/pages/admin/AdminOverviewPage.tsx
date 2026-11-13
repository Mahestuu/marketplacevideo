import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useAntreanVerifikasi, useSengketa } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { OverviewCards } from '@/features/admin/OverviewCards'
import { VerificationQueue } from '@/features/admin/VerificationQueue'
import { DisputeList } from '@/features/admin/DisputeList'

export function AdminOverviewPage() {
  const { data: antrean = [] } = useAntreanVerifikasi()
  const { data: sengketa = [] } = useSengketa()

  return (
    <ShellSesi judul="Ringkasan" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <OverviewCards />

        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-bold text-teks">Antrean verifikasi</h2>
              <Link
                to="/admin/verifikasi"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-utama dark:text-cyan"
              >
                Semua
                <ArrowRight size={11} aria-hidden />
              </Link>
            </div>
            <VerificationQueue data={antrean} batas={3} />
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-bold text-teks">Sengketa</h2>
              <Link
                to="/admin/sengketa"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-utama dark:text-cyan"
              >
                Semua
                <ArrowRight size={11} aria-hidden />
              </Link>
            </div>
            <DisputeList data={sengketa} />
          </Card>
        </div>
      </div>
    </ShellSesi>
  )
}
