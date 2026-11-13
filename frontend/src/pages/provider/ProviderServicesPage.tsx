import { Link } from 'react-router'
import { Eye, Plus, Star } from 'lucide-react'
import { currentProvider, mockCategories, mockServices } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { formatRupiah, formatTanggal } from '@/lib/format'

export function ProviderServicesPage() {
  const layanan = mockServices.filter((s) => s.providerId === currentProvider.id)
  const verifikasi = currentProvider.providerProfile?.verificationStatus ?? 'belum'

  const namaKategori = (id: string) => {
    const anak = mockCategories.find((c) => c.id === id)
    if (!anak) return 'tanpa kategori'
    const induk = mockCategories.find((c) => c.id === anak.parentId)
    return induk ? `${induk.name} · ${anak.name}` : anak.name
  }

  return (
    <AppShell
      peran={currentProvider.role}
      judul="Layanan saya"
      user={currentProvider}
      statusVerifikasi={verifikasi}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[12.5px] leading-relaxed text-teks-kedua">
            Harga di sini hanya jangkar. Angka final tetap disepakati lewat penawaran di
            percakapan.
          </p>
          {/* GELOMBANG 3: form layanan baru belum tersambung */}
          <Button varian="kedua" ukuran="sm" disabled aria-label="Layanan baru, belum aktif">
            <Plus size={13} aria-hidden />
            Layanan baru
          </Button>
        </div>

        <Card className="overflow-hidden p-0">
          {layanan.length === 0 ? (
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
                      {s.slug} · {s.views} tayangan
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
                      {namaKategori(s.categoryId)}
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
                          {s.slug} · {s.views} tayangan
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-teks-kedua">
                        {namaKategori(s.categoryId)}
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
            Peringkat rata-rata {currentProvider.providerProfile?.ratingAvg ?? '-'} dari{' '}
            {currentProvider.providerProfile?.reviewCount ?? 0} ulasan ·{' '}
            {currentProvider.providerProfile?.ordersDone ?? 0} order selesai
          </p>
        )}

        <p className="mono text-[10px] text-teks-samar">
          Data contoh, terakhir disegarkan {formatTanggal(new Date().toISOString())}
        </p>
      </div>
    </AppShell>
  )
}
