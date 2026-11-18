import { cn } from '@/lib/cn'
import type { Message } from '@/types/offer'

interface Props {
  pesan: Message
  /** Benar bila pesan ini dikirim pengguna yang sedang melihat. */
  sendiri: boolean
  namaPengirim: string
}

/**
 * Pesan sistem tampil di tengah, mono, kecil — ia bukan percakapan, ia penanda
 * konteks. Menggayakannya seperti pesan orang akan membuat thread terbaca
 * seolah ada pihak ketiga yang ikut bicara.
 */
export function GelembungPesan({ pesan, sendiri, namaPengirim }: Props) {
  if (pesan.type === 'sistem') {
    return (
      <p className="mono px-2 py-1 text-center text-[10.5px] leading-relaxed text-teks-samar">
        {pesan.body}
      </p>
    )
  }

  return (
    <div className={cn('flex w-full', sendiri ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[85%] sm:max-w-[70%]', sendiri ? 'items-end' : 'items-start')}>
        {!sendiri && (
          <p className="mb-0.5 px-1 text-[10.5px] text-teks-samar">{namaPengirim}</p>
        )}

        <div
          className={cn(
            'rounded-2xl border px-3 py-2',
            // Kaca sengaja tidak dipakai di sini: gelembung muncul puluhan kali
            // per thread, dan lapisan blur bertumpuk membuat gulir tersendat.
            sendiri
              ? 'rounded-br-md border-utama/25 bg-utama/12'
              : 'rounded-bl-md border-kaca-garis bg-kaca',
          )}
        >
          <p className="text-[13.5px] leading-relaxed whitespace-pre-line text-teks">{pesan.body}</p>
        </div>
      </div>
    </div>
  )
}
