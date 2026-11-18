import { Link } from 'react-router'
import { MessageSquare } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useDaftarPercakapan } from '@/lib/usePercakapan'
import { useSesi } from '@/lib/sesi'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { formatRelatif } from '@/lib/format'

/**
 * Daftar thread. Cuplikan pesan terakhir diambil dari `lastMessagePreview` di
 * server, jadi halaman ini tidak perlu memuat seluruh isi setiap percakapan
 * hanya untuk menampilkan satu baris.
 */
export function PercakapanIndexPage() {
  const { pengguna } = useSesi()
  const { data: daftar, isLoading } = useDaftarPercakapan()

  const urut = [...(daftar ?? [])].sort((a, b) => {
    const wa = a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0
    const wb = b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0
    return wb - wa
  })

  return (
    <ShellSesi judul="Pesan">
      <div className="flex flex-col gap-3">
        <p className="text-[12.5px] leading-relaxed text-teks-kedua">
          Satu percakapan per orang, bukan per layanan. Penawaran yang disepakati di sini
          menjadi order.
        </p>

        {isLoading && (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && urut.length === 0 && (
          <EmptyState
            judul="Belum ada percakapan"
            keterangan="Buka profil editor atau halaman layanan, lalu tekan Mulai percakapan."
            aksi={
              <Link to="/kategori" className="text-sm font-semibold text-utama-teks underline">
                Jelajahi editor
              </Link>
            }
          />
        )}

        {urut.map((c) => {
          const lawan = c.customer?.id === pengguna?.id ? c.provider : c.customer
          const belumDibaca = (c.unreadCount ?? 0) > 0

          return (
            <Link key={c.code} to={`/pesan/${c.code}`} className="block">
              <Card className="flex items-center gap-3 p-3 transition-colors hover:border-utama/40">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-utama/15 text-[11px] font-semibold text-utama-teks">
                  {(lawan?.name ?? '?').slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13.5px] font-semibold text-teks">
                      {lawan?.name ?? 'Percakapan'}
                    </p>
                    {c.lastMessageAt && (
                      <span className="mono shrink-0 text-[10px] text-teks-samar">
                        {formatRelatif(c.lastMessageAt)}
                      </span>
                    )}
                  </div>

                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="truncate text-[12px] text-teks-kedua">
                      {c.lastMessage?.body ?? 'Belum ada pesan'}
                    </p>
                    {belumDibaca && <Badge tone="info">{c.unreadCount}</Badge>}
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}

        <p className="flex items-center gap-1.5 text-[10.5px] text-teks-samar">
          <MessageSquare size={10} aria-hidden />
          Pesan baru muncul otomatis setiap 5 detik selama tab ini terbuka.
        </p>
      </div>
    </ShellSesi>
  )
}
