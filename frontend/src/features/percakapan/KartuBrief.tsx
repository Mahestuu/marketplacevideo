import { FileText } from 'lucide-react'
import type { BriefPayload } from '@/types/offer'

interface Props {
  isi: BriefPayload
}

/**
 * Brief adalah pesan biasa yang terstruktur, bukan formulir terpisah yang
 * memutus percakapan. Ia tampil sebagai kartu di dalam thread supaya editor
 * bisa membacanya di tempat ia akan menjawab.
 */
export function KartuBrief({ isi }: Props) {
  const baris: [string, string][] = [
    ['platform', isi.platform ?? '-'],
    ['durasi target', isi.durasiTarget ?? '-'],
    ['gaya', isi.gaya ?? '-'],
    ['tenggat diinginkan', isi.tenggat ?? '-'],
  ]

  return (
    <div className="flex w-full justify-start">
      <div className="w-full max-w-md rounded-2xl border border-purple/25 bg-purple/[0.06] p-3">
        <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.05em] text-purple-teks uppercase">
          <FileText size={11} aria-hidden />
          Brief dari pelanggan
        </p>

        <dl className="mono flex flex-col gap-1 text-[10.5px]">
          {baris.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3">
              <dt className="text-teks-kedua">{k}</dt>
              <dd className="text-right text-teks">{v}</dd>
            </div>
          ))}
        </dl>

        {isi.catatan && (
          <p className="mt-2 text-[11px] leading-relaxed text-teks-kedua">{isi.catatan}</p>
        )}

        {isi.referensi && (
          <a
            href={isi.referensi}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-block text-[11px] text-utama-teks underline"
          >
            Buka referensi
          </a>
        )}
      </div>
    </div>
  )
}
