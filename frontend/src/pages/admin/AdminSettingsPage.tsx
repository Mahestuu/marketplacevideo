import { ShellSesi } from '@/components/layout/ShellSesi'
import { PlaceholderPage } from '@/pages/public/PlaceholderPage'

export function AdminSettingsPage() {
  return (
    <ShellSesi judul="Pengaturan" hanya={['admin', 'super_admin']}>
      <PlaceholderPage
        judul="Pengaturan platform"
        gelombang="Gelombang 5"
        keterangan="Hanya super admin. Berisi tenggat sengketa, batas revisi, dan kunci integrasi."
      />
    </ShellSesi>
  )
}
