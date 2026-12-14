import { useState } from 'react'
import { Link } from 'react-router'
import { Eye, Plus, Star } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useKategori, useLayanan, useRingkasanPenyedia } from '@/lib/data'
import { useSesi } from '@/lib/sesi'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { FormLayananBaru } from '@/features/provider/FormLayananBaru'
import { formatRupiah, formatTanggal } from '@/lib/format'

export function ProviderServicesPage() {
  const { pengguna } = useSesi()
  const { data: layanan = [], isLoading } = useLayanan({ provider: pengguna?.id })
  const { data: ringkas } = useRingkasanPenyedia()
  const { data: kategori = [] } = useKategori()
  const [bukaForm, setBukaForm] = useState(false)

  return (
    <ShellSesi judul="Layanan saya" hanya={['user', 'admin', 'super_admin']} perluProfilJasa>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[12.5px] leading-relaxed text-teks-kedua">
            Harga di sini hanya jangkar. Angka final tetap disepakati lewat penawaran di
            percakapan.
          </p>
          <Button
            varian="kedua"
            ukuran="sm"
            onClick={() => setBukaForm((v) => !v)}
            aria-expanded={bukaForm}
          >
            <Plus size={13} aria-hidden />
            Layanan baru
          </Button>
        </div>

        {bukaForm && (
          <FormLayananBaru
            kategori={kategori}
            onSelesai={() => setBukaForm(false)}
            onBatal={() => setBukaForm(false)}
          />
        )}

        <Card className="overflow-hidden p-0">
          {isLoading ? (
            <p className="py-8 text-center text-[12px] text-teks-samar" role="status">
              Memuat layanan…
            </p>
          ) : layanan.length === 0 ? (
            <div className="p-4">
              <EmptyState
                judul="Anda belum membuka layanan"
                keterangan="Layanan adalah pintu masuk pelanggan. Tanpa layanan aktif, Anda tidak muncul di pencarian."
              />
            </div>
          ) : (
            <>
              {/* Ponsel: kartu bertumpuk. Tabel 680px di wadah 349px memaksa geser
                  331px, dan kolom harga jadi tidak terlihat tanpa swipe. */}
              <ul className="flex flex-col divide-y divide-kaca-garis md:hidden">
                {layanan.map((s) => (
                  <li key={s.id} className="p-3">
                    <p className="text-[12.5px] font-semibold text-teks">{s.title}</p>
                    <p className="mono mt-0.5 text-[10px] text-teks-samar">
                      {s.slug}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <StatusBadge
                        kind="akun"
                        value={s.status === 'aktif' ? 'aktif' : 'tertunda'}
                      />
                      <span className="mono text-[12px] font-bold text-teks">
                        {formatRupiah(s.priceFrom)}
                      </span>
                      <span className="text-[10.5px] text-teks-kedua">
                        {s.deliveryDays} hari · {s.revisions} revisi
                      </span>
                    </div>

                    <p className="mt-1 text-[10.5px] text-teks-samar">
                      {s.category?.name ?? 'tanpa kategori'}
                    </p>

                    <Link
                      to="/kategori"
                      className="mt-2 inline-flex h-10 w-full items-center justify-center gap-1 rounded-lg border border-kaca-garis text-[11px] font-semibold text-teks transition-colors hover:border-utama/40"
                    >
                      <Eye size={11} aria-hidden />
                      Lihat di pasar
                    </Link>
                  </li>
                ))}
              </ul>

              {/* >=768px: tabel penuh */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-kaca-garis">
                    {['Layanan', 'Kategori', 'Mulai dari', 'Pengerjaan', 'Status', ''].map((h, i) => (
                      <th
                        key={h || i}
                        scope="col"
                        className="px-3 py-2 text-[10px] font-semibold tracking-[0.04em] text-teks-samar uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {layanan.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b border-kaca-garis transition-colors last:border-0 hover:bg-teks/[0.02]"
                    >
                      <td className="px-3 py-2.5">
                        <p className="text-[12.5px] font-semibold text-teks">{s.title}</p>
                        <p className="mono text-[10px] text-teks-samar">
                          {s.slug}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-teks-kedua">
                        {s.category?.name ?? 'tanpa kategori'}
                      </td>
                      <td className="mono px-3 py-2.5 text-[11.5px] font-semibold whitespace-nowrap text-teks">
                        {formatRupiah(s.priceFrom)}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] whitespace-nowrap text-teks-kedua">
                        {s.deliveryDays} hari · {s.revisions} revisi
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge
                          kind="akun"
                          value={s.status === 'aktif' ? 'aktif' : 'tertunda'}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Link
                          to={`/kategori`}
                          aria-label={`Lihat layanan ${s.title} di pasar`}
                          className="inline-flex h-10 items-center gap-1 rounded-lg border border-kaca-garis px-3 text-[11px] font-semibold text-teks transition-colors hover:border-utama/40"
                        >
                          <Eye size={11} aria-hidden />
                          Lihat
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            </>
          )}
        </Card>

        {layanan.length > 0 && (
          <p className="flex items-center gap-1.5 text-[11px] text-teks-samar">
            <Star size={11} aria-hidden className="text-amber-teks" />
            Peringkat rata-rata {pengguna?.providerProfile?.ratingAvg ?? '-'} dari{' '}
            {pengguna?.providerProfile?.reviewCount ?? 0} ulasan ·{' '}
            {ringkas?.activeOrders ?? 0} order berjalan
          </p>
        )}

        <p className="mono text-[10px] text-teks-samar">
          Data contoh, terakhir disegarkan {formatTanggal(new Date().toISOString())}
        </p>
      </div>
    </ShellSesi>
  )
}
