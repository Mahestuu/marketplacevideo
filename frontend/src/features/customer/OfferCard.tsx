import type { Offer } from '@/types'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'

interface Props {
  offer: Offer
  aksi?: React.ReactNode
  className?: string
}

const labelStatus: Record<string, string> = {
  terkirim: 'menunggu jawaban',
  digantikan: 'digantikan',
  diterima: 'diterima',
  ditolak: 'ditolak',
  ditutup: 'ditutup',
  kedaluwarsa: 'kedaluwarsa',
}

/**
 * Panel bukti: penawaran dibaca seperti dokumen yang tersimpan, bukan gelembung
 * chat yang bisa disangkal. Panel gelap + label mono adalah bagian dari makna,
 * bukan hiasan — ia menandai "ini catatan", bukan "ini promosi".
 */
export function OfferCard({ offer, aksi, className }: Props) {
  const baris: [string, string][] = [
    ['harga', formatRupiah(offer.price)],
    ['pengerjaan', `${offer.deliveryDays} hari kerja`],
    ['revisi', `${offer.revisions} kali`],
    ['tenggat revisi', `${offer.revisionDays} hari`],
    ['kedaluwarsa', formatTanggal(offer.expiresAt)],
    ['status', labelStatus[offer.status] ?? offer.status],
  ]

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-(--panel-garis) bg-(--panel-dasar) text-(--panel-teks)',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-(--panel-garis) px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-(--panel-titik-merah)" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-(--panel-titik-amber)" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-(--panel-titik-emerald)" aria-hidden />
        <span className="mono ml-1.5 text-[10px] tracking-[0.04em] text-(--panel-teks-samar)">
          penawaran {offer.code}
        </span>
        <span
          className="ml-auto h-1.5 w-1.5 rounded-full bg-(--panel-aksen) motion-safe:animate-pulse"
          aria-hidden
        />
      </div>

      <dl className="mono flex flex-col gap-1.5 px-3 py-2.5 text-[11px]">
        {baris.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3">
            <dt className="text-(--panel-teks-samar)">{k}</dt>
            <dd className="text-right font-medium text-(--panel-teks)">{v}</dd>
          </div>
        ))}
      </dl>

      {offer.includes.length > 0 && (
        <div className="border-t border-(--panel-garis) px-3 py-2.5">
          <p className="mb-1.5 text-[9.5px] font-semibold tracking-[0.06em] text-(--panel-teks-samar) uppercase">
            Lingkup pekerjaan
          </p>
          <ul className="flex flex-col gap-1">
            {offer.includes.map((isi) => (
              <li key={isi} className="flex items-start gap-1.5 text-[11px] text-(--panel-teks-kedua)">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-(--panel-aksen)" aria-hidden />
                {isi}
              </li>
            ))}
          </ul>
        </div>
      )}

      {offer.note && (
        <p className="border-t border-(--panel-garis) px-3 py-2.5 text-[11.5px] leading-relaxed text-(--panel-teks-kedua)">
          {offer.note}
        </p>
      )}

      {aksi && <div className="flex flex-wrap gap-2 border-t border-(--panel-garis) px-3 py-2.5">{aksi}</div>}
    </div>
  )
}
