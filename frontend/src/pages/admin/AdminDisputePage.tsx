import { ShellSesi } from '@/components/layout/ShellSesi'
import { Card } from '@/components/ui/Card'
import { DisputeList } from '@/features/admin/DisputeList'
import { useSengketa } from '@/lib/data'

export function AdminDisputePage() {
  const { data = [], isLoading } = useSengketa()

  return (
    <ShellSesi judul="Sengketa" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-teks-kedua">
          Sengketa membekukan order, bukan chat. Kedua pihak masih bisa berdamai di
          percakapan sebelum admin memutuskan.
        </p>

        <Card className="p-4">
          {isLoading ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat sengketa…
            </p>
          ) : (
            <DisputeList data={data} />
          )}
        </Card>
      </div>
    </ShellSesi>
  )
}
