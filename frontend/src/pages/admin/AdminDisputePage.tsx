import { currentAdmin } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { DisputeList } from '@/features/admin/DisputeList'

export function AdminDisputePage() {
  return (
    <AppShell peran={currentAdmin.role} judul="Sengketa" user={currentAdmin}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-teks-kedua">
          Sengketa membekukan order, bukan percakapan. Perdamaian dinegosiasikan di chat
          sebelum admin memutuskan.
        </p>

        <Card className="p-4">
          <DisputeList />
        </Card>
      </div>
    </AppShell>
  )
}
