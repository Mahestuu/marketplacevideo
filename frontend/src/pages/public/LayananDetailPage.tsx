import { Link, useParams } from 'react-router'
import { Clock, RefreshCw, Check, MessageSquare, ChevronRight } from 'lucide-react'
import { useLayananSatu } from '@/lib/data'
import { useKaryaEditor, useProfilEditor } from '@/lib/usePenyedia'
import { DindingKarya } from '@/features/katalog/DindingKarya'
import { rupiah } from '@/features/katalog/KartuEditor'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

/**
 * /layanan/{slug} — detail satu layanan.
 *
 * Harga di sini jangkar, bukan harga final. Kalimat itu ditulis di halaman,
 * bukan disembunyikan: customer yang datang dari marketplace lain mengharapkan
 * tombol "pesan sekarang" dengan harga patok, dan kecewa saat tahu harus
 * bernegosiasi.
 */
export function LayananDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: layanan, isLoading, isError } = useLayananSatu(slug)

  const username = layanan?.provider?.username ?? undefined
  const { data: profil } = useProfilEditor(username)
  const { data: karya } = useKaryaEditor(username)

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="mt-4 h-64 w-full rounded-2xl" />
      </div>
    )
  }

  if (isError || !layanan) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <EmptyState
          judul="Layanan tidak ditemukan"
          keterangan="Alamat ini mungkin salah, atau layanannya sudah disembunyikan editor."
          aksi={
            <Link to="/kategori" className="text-sm font-semibold text-utama-teks underline">
              Jelajahi editor lain
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <nav aria-label="Remah roti" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-teks-samar">
        <Link to="/kategori" className="hover:text-teks">
          Kategori
        </Link>
        {layanan.category && (
          <>
            <ChevronRight size={13} aria-hidden />
            <Link to={`/kategori/${layanan.category.slug}`} className="hover:text-teks">
              {layanan.category.name}
            </Link>
          </>
        )}
        <ChevronRight size={13} aria-hidden />
        <span className="text-teks-kedua">{layanan.title}</span>
      </nav>

      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <div>
          <h1 className="text-2xl font-semibold text-teks md:text-3xl">{layanan.title}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {layanan.format && (
              <Badge tone="netral">
                {layanan.format === 'short'
                  ? 'Short video'
                  : layanan.format === 'long'
                    ? 'Long video'
                    : 'Short & long'}
              </Badge>
            )}
            {layanan.provider?.verificationStatus === 'disetujui' && (
              <Badge tone="info">Editor terverifikasi</Badge>
            )}
          </div>

          <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-teks-kedua">
            {layanan.description}
          </p>

          {layanan.includes.length > 0 && (
            <section className="mt-6">
              <h2 className="text-[15px] font-semibold text-teks">Yang Anda dapat</h2>
              <ul className="mt-2 flex flex-col gap-1.5">
                {layanan.includes.map((i) => (
                  <li key={i} className="flex items-start gap-2 text-[14px] text-teks-kedua">
                    <Check size={14} aria-hidden className="mt-0.5 shrink-0 text-emerald" />
                    {i}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {username && karya && karya.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-[15px] font-semibold text-teks">
                Karya lain dari editor ini
              </h2>
              <DindingKarya karya={karya.slice(0, 3)} />
            </section>
          )}
        </div>

        <aside className="md:sticky md:top-20 md:self-start">
          <div className="rounded-2xl border border-kaca-garis bg-kaca/70 p-4 backdrop-blur-md">
            <p className="text-[13px] text-teks-kedua">
              mulai <span className="mono text-lg font-semibold text-teks">{rupiah(layanan.priceFrom)}</span>
            </p>
            <p className="mt-1 text-[12px] text-teks-samar">
              Harga final disepakati lewat penawaran di percakapan.
            </p>

            <div className="mt-4 flex flex-col gap-2 border-t border-kaca-garis pt-3 text-[13px] text-teks-kedua">
              <span className="flex items-center gap-2">
                <Clock size={13} aria-hidden />
                {layanan.deliveryDays} hari kerja
              </span>
              <span className="flex items-center gap-2">
                <RefreshCw size={13} aria-hidden />
                {layanan.revisions > 0 ? `${layanan.revisions} kali revisi` : 'Tanpa revisi'}
              </span>
            </div>

            <button
              type="button"
              disabled
              title="Percakapan dibuka di Gelombang 4"
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-utama px-4 text-sm font-semibold text-white opacity-60 disabled:cursor-not-allowed dark:bg-cyan dark:text-slate-950"
            >
              <MessageSquare size={15} aria-hidden />
              Mulai percakapan
            </button>
            <p className="mt-1.5 text-center text-[11px] text-teks-samar">Gelombang 4</p>

            {profil && (
              <Link
                to={`/penyedia/${profil.username}`}
                className="mt-4 flex items-center gap-3 rounded-xl border border-kaca-garis p-2.5 transition-colors hover:border-utama/40"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-utama/15 text-[12px] font-semibold text-utama-teks">
                  {profil.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-teks">{profil.displayName}</p>
                  <p className="text-[11px] text-teks-samar">
                    {profil.reviewCount > 0
                      ? `${profil.ratingAvg.toFixed(1)} · ${profil.ordersDone} selesai`
                      : 'Editor baru'}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
