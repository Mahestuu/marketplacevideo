import { useState } from 'react'
import { Send } from 'lucide-react'
import { cn } from '@/lib/cn'

const BATAS = 2000

interface Props {
  onKirim: (isi: string) => void
  sedangKirim?: boolean
  nilaiAwal?: string
  /** Alasan kotak tulis terkunci, misalnya saat percakapan dibekukan. */
  terkunci?: string | null
}

/**
 * Kotak tulis menempel di bawah thread. Hitungan karakter muncul hanya saat
 * mendekati batas — angka yang selalu tampil membuat orang menulis lebih
 * pendek dari yang perlu.
 */
export function KotakTulis({ onKirim, sedangKirim, nilaiAwal, terkunci }: Props) {
  const [isi, setIsi] = useState(nilaiAwal ?? '')

  const kosong = isi.trim().length === 0
  const sisa = BATAS - isi.length
  const dekatBatas = sisa <= 200

  function kirim() {
    if (kosong || sedangKirim) return
    onKirim(isi.trim())
    setIsi('')
  }

  if (terkunci) {
    return (
      <p className="rounded-xl border border-kaca-garis bg-kaca/50 px-3 py-2.5 text-[12px] text-teks-kedua">
        {terkunci}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-end gap-2">
        <textarea
          value={isi}
          onChange={(e) => setIsi(e.target.value.slice(0, BATAS))}
          onKeyDown={(e) => {
            // Enter mengirim, Shift+Enter membuat baris baru — kebiasaan yang
            // sudah tertanam di semua aplikasi chat.
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              kirim()
            }
          }}
          rows={2}
          aria-label="Tulis pesan"
          placeholder="Tulis pesan…"
          className="min-h-11 flex-1 resize-none rounded-xl border border-kaca-garis bg-kaca px-3 py-2 text-[13.5px] leading-relaxed text-teks placeholder:text-teks-samar focus:outline-2 focus:outline-offset-2 focus:outline-utama"
        />

        <button
          type="button"
          onClick={kirim}
          disabled={kosong || sedangKirim}
          aria-label="Kirim pesan"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-utama text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cyan dark:text-slate-950"
        >
          <Send size={16} aria-hidden />
        </button>
      </div>

      <p
        className={cn(
          'mono text-right text-[10px]',
          dekatBatas ? 'text-amber-teks' : 'text-teks-samar',
        )}
      >
        {dekatBatas ? `${sisa} karakter tersisa` : ''}
      </p>
    </div>
  )
}
