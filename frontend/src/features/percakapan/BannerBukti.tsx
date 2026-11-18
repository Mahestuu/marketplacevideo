import { Info } from 'lucide-react'

/**
 * Satu baris di atas thread. Bukan peringatan, bukan larangan — hanya
 * keterangan bahwa percakapan ini tersimpan. Platform tidak memblokir nomor
 * telepon atau tautan luar; memblokir hanya membuat orang pindah lebih cepat
 * dan lebih diam-diam (spec 9.4).
 */
export function BannerBukti() {
  return (
    <p className="flex items-start gap-1.5 rounded-lg bg-teks/4 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-teks-kedua">
      <Info size={11} aria-hidden className="mt-0.5 shrink-0" />
      Percakapan di sini tersimpan dan bisa dipakai sebagai bukti bila terjadi sengketa.
    </p>
  )
}
