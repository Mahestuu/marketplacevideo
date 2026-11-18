import { ArrowRight, Bell, ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { Card } from '@/components/ui/Card'
import { ActiveOrders } from '@/features/customer/ActiveOrders'
import { OfferInbox } from '@/features/customer/OfferInbox'
import { useOrder, usePenawaran } from '@/lib/data'
import { useSesi } from '@/lib/sesi'

const AKTIF = ['menunggu_pembayaran', 'menunggu_konfirmasi', 'dikerjakan', 'revisi', 'menunggu_tinjauan']

export function CustomerDashboardPage() {
  const { pengguna } = useSesi()
  const { data: order = [], isLoading: memuatOrder } = useOrder()
  const { data: penawaran = [], isLoading: memuatTawaran } = usePenawaran()

  const berjalan = order.filter((o) => AKTIF.includes(o.status)).length
  const menungguJawaban = penawaran.filter((o) => o.status === 'terkirim').length
  const namaDepan = pengguna?.name.split(' ')[0] ?? ''

  const ringkas = [
    { label: 'Order berjalan', nilai: berjalan, Ikon: ClipboardList, nada: 'text-cyan-teks' },
    { label: 'Penawaran menunggu', nilai: menungguJawaban, Ikon: Bell, nada: 'text-purple-teks' },
  ]

  return (
    <ShellSesi judul="Dasbor">
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-[19px] font-extrabold tracking-[-0.02em] text-teks">
            Halo, {namaDepan}
          </h2>
          <p className="mt-0.5 text-[12px] text-teks-kedua">
            Ini yang sedang berjalan sekarang.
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
          {memuatOrder ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat order…
            </p>
          ) : (
            <ActiveOrders data={order} />
          )}
        </Card>

        <Card className="p-4">
          <h3 className="mb-3 text-[13px] font-bold text-teks">Penawaran masuk</h3>
          {memuatTawaran ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat penawaran…
            </p>
          ) : (
            <OfferInbox data={penawaran} />
          )}
        </Card>

        {!pengguna?.providerProfile && (
          <Card className="p-4">
            <h3 className="text-[13px] font-bold text-teks">Ingin menawarkan jasa?</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-teks-kedua">
              Buka profil editor, pasang karya, lalu tampil di katalog. Verifikasi diperiksa
              terpisah dan hanya dibutuhkan untuk menerima order.
            </p>
            <Link
              to="/penyedia/buka"
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-utama px-4 text-sm font-semibold text-white dark:bg-cyan dark:text-slate-950"
            >
              Buka jasa
              <ArrowRight size={14} aria-hidden />
            </Link>
          </Card>
        )}
      </div>
    </ShellSesi>
  )
}
