import { Check, Clock, RefreshCw, X } from 'lucide-react'
import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Offer } from '@/types/offer'

interface Props {
  penawaran: Offer
  /** Bisa diterima hanya bila pengguna customer dan penawaran masih terkirim. */
  bisaTerima: boolean
  alasanTidakBisa?: string
  sedangKirim?: boolean
  onTerima?: () => void
  onTolak?: () => void
}

const LABEL: Record<Offer['status'], string> = {
  terkirim: 'Menunggu jawaban Anda',
  digantikan: 'Sudah diganti penawaran baru',
  diterima: 'Diterima',
  ditolak: 'Ditolak',
  ditutup: 'Ditutup',
  kedaluwarsa: 'Kedaluwarsa',
}

/**
 * Penawaran tampil sebagai kartu, bukan pesan teks biasa. Angka yang harus
 * disepakati dua orang tidak boleh terbaca sebagai kalimat yang bisa
 * ditafsirkan berbeda.
 */
export function KartuPenawaran({
  penawaran,
  bisaTerima,
  alasanTidakBisa,
  sedangKirim,
  onTerima,
  onTolak,
}: Props) {
  const berlaku = penawaran.status === 'terkirim'

  return (
    <div className="flex w-full justify-start">
      <div
        className={cn(
          'w-full max-w-md rounded-2xl border p-3.5',
          berlaku
            ? 'border-purple/30 bg-purple/[0.07]'
            : 'border-kaca-garis bg-kaca/50',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[10px] font-semibold tracking-[0.06em] text-purple-teks uppercase">
            Penawaran
          </p>
          <p className="mono text-[10px] text-teks-kedua">{LABEL[penawaran.status]}</p>
        </div>

        <p className="mono mt-1.5 text-xl leading-none font-bold text-teks">
          {formatRupiah(penawaran.price)}
        </p>

        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-teks-kedua">
          <span className="flex items-center gap-1">
            <Clock size={11} aria-hidden />
            {penawaran.deliveryDays} hari kerja
          </span>
          <span className="flex items-center gap-1">
            <RefreshCw size={11} aria-hidden />
            {penawaran.revisions > 0 ? `${penawaran.revisions} kali revisi` : 'tanpa revisi'}
          </span>
        </div>

        {penawaran.includes.length > 0 && (
          <ul className="mt-2 flex flex-col gap-0.5">
            {penawaran.includes.map((i) => (
              <li key={i} className="flex items-start gap-1.5 text-[11.5px] text-teks-kedua">
                <Check size={10} aria-hidden className="mt-1 shrink-0 text-emerald" />
                {i}
              </li>
            ))}
          </ul>
        )}

        {penawaran.note && (
          <p className="mt-2 text-[11.5px] leading-relaxed text-teks-kedua">{penawaran.note}</p>
        )}

        {berlaku && (
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!bisaTerima || sedangKirim}
                onClick={onTerima}
                className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-purple px-3 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
              >
                Terima
              </button>
              <button
                type="button"
                disabled={!bisaTerima || sedangKirim}
                onClick={onTolak}
                className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-kaca-garis px-3 text-[13px] text-teks-kedua disabled:cursor-not-allowed disabled:opacity-55"
              >
                <X size={12} aria-hidden />
                Tolak
              </button>
            </div>

            {!bisaTerima && alasanTidakBisa && (
              <p className="text-[10.5px] leading-relaxed text-teks-kedua">{alasanTidakBisa}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
