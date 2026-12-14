import { useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const BATAS_BYTE = 2 * 1024 * 1024

interface Props {
  onUnggah: (berkas: File) => void
  urlSekarang?: string | null
  sedangKirim?: boolean
  label?: string
}

/**
 * Unggah satu foto sampul, 16:9, maksimal 2 MB.
 *
 * Ukuran diperiksa di sini sebelum menyentuh jaringan: mengunggah 4 MB lalu
 * ditolak server menghabiskan kuota pengguna dan membuat form terasa rusak.
 */
export function UnggahFoto({ onUnggah, urlSekarang, sedangKirim, label = 'Foto sampul' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pratinjau, setPratinjau] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const berkas = e.target.files?.[0]
    if (!berkas) return

    if (berkas.size > BATAS_BYTE) {
      setGalat('Ukuran foto maksimal 2 MB.')
      e.target.value = ''
      return
    }

    setGalat(null)
    setPratinjau(URL.createObjectURL(berkas))
    onUnggah(berkas)
  }

  const tampil = pratinjau ?? urlSekarang ?? null

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-teks">{label}</p>

      <div className="flex items-center gap-3">
        <div className="aspect-video w-32 shrink-0 overflow-hidden rounded-xl border border-kaca-garis bg-teks/8">
          {tampil ? (
            <img src={tampil} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-teks-samar">
              <ImagePlus size={18} aria-hidden />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Button
            type="button"
            varian="kedua"
            ukuran="sm"
            disabled={sedangKirim}
            onClick={() => inputRef.current?.click()}
          >
            {tampil ? 'Ganti foto' : 'Pilih foto'}
          </Button>
          <p className="text-[11px] text-teks-samar">JPG, PNG, atau WebP, maksimal 2 MB. Rasio dipotong 16:9.</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label={label}
        onChange={pilih}
      />

      {galat && (
        <p role="alert" className="text-[12px] text-red-700 dark:text-red-400">
          {galat}
        </p>
      )}
    </div>
  )
}
