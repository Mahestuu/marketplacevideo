import { currentAdmin } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { PlaceholderPage } from '@/pages/public/PlaceholderPage'

export function AdminSettingsPage() {
  return (
    <AppShell peran={currentAdmin.role} judul="Pengaturan" user={currentAdmin}>
      <PlaceholderPage
        judul="Pengaturan platform"
        gelombang="Gelombang 5"
        keterangan="Hanya super admin. Berisi tenggat sengketa, batas revisi, dan kunci integrasi."
      />
    </AppShell>
  )
}
