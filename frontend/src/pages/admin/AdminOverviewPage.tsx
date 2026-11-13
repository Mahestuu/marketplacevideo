import { Link } from 'react-router'
import { ArrowRight, Info } from 'lucide-react'
import { currentAdmin } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { OverviewCards } from '@/features/admin/OverviewCards'
import { VerificationQueue } from '@/features/admin/VerificationQueue'
import { DisputeList } from '@/features/admin/DisputeList'

export function AdminOverviewPage() {
  return (
    <AppShell peran={currentAdmin.role} judul="Ringkasan" user={currentAdmin}>
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-cyan/25 bg-cyan/[0.06] p-3">
          <Info size={14} aria-hidden className="mt-0.5 shrink-0 text-cyan-teks" />
          <p className="text-[11.5px] leading-relaxed text-teks-kedua">
            Semua angka di halaman ini dihitung dari <strong className="text-teks">data contoh</strong>.
            Belum ada sambungan ke basis data.
          </p>
        </div>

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
            <VerificationQueue batas={3} />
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
            <DisputeList />
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
