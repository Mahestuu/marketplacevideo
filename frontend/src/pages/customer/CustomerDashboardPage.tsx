import { currentUser } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { ActiveOrders } from '@/features/customer/ActiveOrders'
import { OfferInbox } from '@/features/customer/OfferInbox'
import { orderAktif, penawaranTerkirim } from '@/mocks'
import { Bell, ClipboardList } from 'lucide-react'

export function CustomerDashboardPage() {
  const berjalan = orderAktif(currentUser.id).length
  const penawaran = penawaranTerkirim(currentUser.id).length
  const namaDepan = currentUser.name.split(' ')[0]

  const ringkas = [
    { label: 'Order berjalan', nilai: berjalan, Ikon: ClipboardList, nada: 'text-cyan-teks' },
    { label: 'Penawaran menunggu', nilai: penawaran, Ikon: Bell, nada: 'text-purple-teks' },
  ]

  return (
    <AppShell peran={currentUser.role} judul="Dasbor" user={currentUser}>
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-[19px] font-extrabold tracking-[-0.02em] text-teks">
            Halo, {namaDepan}
          </h2>
          <p className="mt-0.5 text-[12px] text-teks-kedua">
            Ini yang sedang berjalan sekarang. Semua angka dari data contoh.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {ringkas.map((r) => (
            <div
              key={r.label}
              data-testid="kartu-ringkas-customer"
              className="rounded-xl border border-kaca-garis bg-kaca/60 p-3.5 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-teks-kedua">{r.label}</p>
                <r.Ikon size={14} aria-hidden className={r.nada} />
              </div>
              <p className="mono text-2xl leading-none font-bold text-teks">{r.nilai}</p>
            </div>
          ))}
        </div>

        <Card className="p-4">
          <h3 className="mb-3 text-[13px] font-bold text-teks">Order berjalan</h3>
          <ActiveOrders />
        </Card>

        <Card className="p-4">
          <h3 className="mb-3 text-[13px] font-bold text-teks">Penawaran masuk</h3>
          <OfferInbox />
        </Card>
      </div>
    </AppShell>
  )
}
