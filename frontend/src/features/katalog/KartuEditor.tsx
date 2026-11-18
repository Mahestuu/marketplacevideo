import { Link } from 'react-router'
import { BadgeCheck, MapPin, Clapperboard, Star } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { EditorKartu as T } from '@/types/katalog'

interface Props {
  editor: T
  className?: string
}

/** Rp150.000 — titik ribuan, tanpa desimal, tanpa spasi setelah Rp. */
export function rupiah(n: number): string {
  return `Rp${n.toLocaleString('id-ID')}`
}

/**
 * Satu kartu editor di katalog.
 *
 * Foto di atas, bukan teks: yang meyakinkan customer adalah hasil kerja, dan
 * sampul adalah hal pertama yang dipindai mata. Editor tanpa foto mendapat
 * kotak abu-abu dengan ikon — bukan gambar rusak, bukan kartu kosong.
 *
 * Editor tanpa ulasan menampilkan lencana "Baru", bukan ★ 0.0. Nol bintang
 * terbaca sebagai penilaian buruk, padahal artinya belum ada penilaian.
 */
export function KartuEditor({ editor, className }: Props) {
  return (
    <Link
      to={`/penyedia/${editor.username}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl',
        'border border-kaca-garis bg-kaca/70 backdrop-blur-md',
        'transition-[transform,border-color] duration-200',
        'hover:-translate-y-0.5 hover:border-utama/40',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama',
        className,
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-teks/8">
        {editor.coverUrl ? (
          <img
            src={editor.coverUrl}
            alt={`Sampul karya ${editor.displayName}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            data-testid="sampul-kosong"
            className="flex h-full w-full items-center justify-center text-teks-samar"
          >
            <Clapperboard size={28} aria-hidden />
          </div>
        )}

        {editor.terverifikasi && (
          <span className="absolute top-2 left-2">
            <Badge tone="info">Terverifikasi</Badge>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[15px] leading-tight font-semibold text-teks">
            {editor.displayName}
          </p>

          {editor.baru ? (
            <Badge tone="netral" className="shrink-0">
              Baru
            </Badge>
          ) : (
            <span className="mono flex shrink-0 items-center gap-1 text-[13px] text-teks-kedua">
              <Star size={13} aria-hidden className="text-amber" />
              {editor.ratingAvg.toFixed(1)}
            </span>
          )}
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-teks-kedua">
          {editor.city && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} aria-hidden />
              {editor.city}
            </span>
          )}
          {editor.city && <span aria-hidden>·</span>}
          <span>{editor.ordersDone} selesai</span>
        </p>

        {editor.skills.length > 0 && (
          <p className="line-clamp-1 text-[12px] text-teks-samar">
            {editor.skills.slice(0, 3).join(' · ')}
          </p>
        )}

        <div className="mt-auto pt-1">
          {editor.hargaMulai !== null ? (
            <p className="text-[13px] text-teks-kedua">
              mulai <span className="mono font-semibold text-teks">{rupiah(editor.hargaMulai)}</span>
            </p>
          ) : (
            <p className="text-[13px] text-teks-samar">Harga menyusul</p>
          )}
        </div>
      </div>
    </Link>
  )
}

/** Ikon centang dipakai halaman profil, bukan kartu — diekspor untuk dipakai ulang. */
export const IkonTerverifikasi = BadgeCheck
