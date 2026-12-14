import { Link, useParams } from 'react-router'
import { ArrowLeft, FileVideo, MessageSquare } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { OrderTimeline } from '@/features/customer/OrderTimeline'
import { PanelAksiOrder } from '@/features/order/PanelAksiOrder'
import { useOrderSatu } from '@/lib/data'
import { formatRupiah, formatTanggal } from '@/lib/format'

export function CustomerOrderPage() {
  const { code } = useParams<{ code: string }>()
  const { data: order, isLoading, isError } = useOrderSatu(code)

  if (isLoading) {
    return (
      <ShellSesi judul="Order">
        <Card className="p-4">
          <p className="py-8 text-center text-[12px] text-teks-samar" role="status">
            Memuat order…
          </p>
        </Card>
      </ShellSesi>
    )
  }

  if (isError || !order) {
    return (
      <ShellSesi judul="Order">
        <Card className="p-4">
          <EmptyState
            judul="Order tidak ditemukan"
            keterangan={`Tidak ada order dengan kode ${code ?? '-'}, atau order ini bukan milik akun Anda.`}
            aksi={
              <Link
                to="/dashboard"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-kaca-garis px-3 text-[12px] font-semibold text-teks"
              >
                <ArrowLeft size={12} aria-hidden />
                Kembali ke dasbor
              </Link>
            }
          />
        </Card>
      </ShellSesi>
    )
  }

  const namaPenyedia = order.provider?.name ?? 'Pembuat jasa'
  const hasil = order.deliveries ?? []
  const sisa = Math.max(order.price - order.amountPaid, 0)
  const riwayat = order.events ?? []

  const ringkasan: [string, string][] = [
    ['harga disepakati', formatRupiah(order.price)],
    ['sudah dibayar', formatRupiah(order.amountPaid)],
    ['sisa', formatRupiah(sisa)],
    ['tenggat', order.deadlineAt ? formatTanggal(order.deadlineAt) : 'belum ditetapkan'],
    ['revisi terpakai', `${order.revisionUsed} dari ${order.revisionLimit}`],
  ]

  return (
    <ShellSesi judul={`Order ${order.code}`}>
      <div className="flex flex-col gap-4">
        <Link
          to="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 text-[11.5px] font-semibold text-teks-kedua transition-colors hover:text-teks"
        >
          <ArrowLeft size={12} aria-hidden />
          Dasbor
        </Link>

        <Card className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-teks">{order.title ?? order.snapshot.title}</h2>
              <p className="mt-0.5 text-[11.5px] text-teks-kedua">
                {namaPenyedia} · dibuat {formatTanggal(order.createdAt)}
              </p>
            </div>
            <StatusBadge kind="order" value={order.status} />
          </div>

          <dl className="mono mt-3 flex flex-col gap-1.5 rounded-lg bg-teks/[0.03] p-3 text-[11px]">
            {ringkasan.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3">
                <dt className="text-teks-samar">{k}</dt>
                <dd className="text-right font-medium text-teks">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-2.5 text-[10.5px] leading-relaxed text-teks-samar">
            Platform tidak menahan uang. Anda transfer langsung ke editor, dan yang dijaga
            di sini cuma catatan kesepakatannya.
          </p>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[1fr_minmax(0,20rem)]">
          <Card className="p-4">
            <h3 className="mb-3 text-[13px] font-bold text-teks">Riwayat status</h3>
            <OrderTimeline events={riwayat} />
          </Card>

          <div className="flex flex-col gap-4">
            <Card className="p-4">
              <h3 className="mb-2.5 text-[13px] font-bold text-teks">Tindakan</h3>
              <PanelAksiOrder order={order} sisi={order.sisi} />
            </Card>

            <Card className="p-4">
              <h3 className="mb-2.5 flex items-center gap-1.5 text-[13px] font-bold text-teks">
                <FileVideo size={13} aria-hidden className="text-emerald-teks" />
                Hasil kerja
              </h3>

              {hasil.length === 0 ? (
                <p className="text-[11.5px] text-teks-samar">
                  Belum ada hasil yang dikirim. Begitu editor mengunggah, berkasnya muncul di sini.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {hasil.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-start gap-2 rounded-lg border border-kaca-garis p-2"
                    >
                      <FileVideo size={13} aria-hidden className="mt-0.5 shrink-0 text-teks-samar" />
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-teks">
                          Versi {d.revisionNumber}
                        </p>
                        <p className="text-[10px] text-teks-samar">
                          dikirim {formatTanggal(d.createdAt)}
                        </p>
                        {d.files[0] && (
                          <a
                            href={d.files[0]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block text-[11px] font-semibold text-utama-teks underline"
                          >
                            Buka hasil
                          </a>
                        )}
                        {d.note && (
                          <p className="mt-0.5 text-[10.5px] text-teks-kedua">{d.note}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-4">
              <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-teks">
                <MessageSquare size={13} aria-hidden className="text-cyan-teks" />
                Percakapan
              </h3>
              <p className="mb-2.5 text-[11.5px] text-teks-kedua">
                Semua perubahan dan kesepakatan tercatat di percakapan ini.
              </p>
              {order.conversationCode ? (
                <Link
                  to={`/pesan/${order.conversationCode}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-kaca-garis text-[11.5px] font-semibold text-teks transition-colors hover:border-utama/40"
                >
                  Buka percakapan
                </Link>
              ) : (
                <p className="text-[11px] text-teks-samar">
                  Order ini tidak terhubung ke percakapan mana pun.
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </ShellSesi>
  )
}
