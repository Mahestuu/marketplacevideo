import { googleEnabled } from '@/config/app'
import { cn } from '@/lib/cn'

interface Props {
  className?: string
}

/**
 * Tombol Google tampil selalu, dengan tanda "Segera".
 *
 * Fitur OAuth-nya belum aktif — kredensial belum diisi di server. Operator
 * memilih menampilkannya sekarang supaya orang tahu opsi ini akan ada, jadi
 * tombolnya `disabled` dan diberi label "Segera". Begitu kredensial diisi dan
 * `VITE_GOOGLE_ENABLED=true` saat build, labelnya hilang dan tombolnya hidup
 * tanpa perubahan kode.
 */
export function GoogleButton({ className }: Props) {
  return (
    <button
      type="button"
      disabled={!googleEnabled}
      aria-label={googleEnabled ? 'Masuk dengan Google' : 'Masuk dengan Google, segera hadir'}
      title={googleEnabled ? undefined : 'Segera hadir'}
      className={cn(
        'inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full',
        'border border-teks/15 bg-teks/[0.04] text-sm font-semibold text-teks',
        'backdrop-blur-md transition-colors duration-200',
        'hover:border-utama/50 hover:bg-teks/[0.07]',
        'disabled:cursor-not-allowed disabled:text-teks-kedua',
        className,
      )}
    >
      <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden>
        <path
          fill="#4285F4"
          d="M45.1 24.5c0-1.6-.1-2.8-.4-4H24v7.6h12c-.2 2-1.5 5-4.4 7l6.8 5.3c4-3.7 6.7-9.2 6.7-15.9z"
        />
        <path
          fill="#34A853"
          d="M24 46c5.9 0 10.8-2 14.4-5.4l-6.8-5.3c-1.9 1.3-4.4 2.2-7.6 2.2-5.9 0-10.9-3.9-12.7-9.3l-7 5.4C7.9 41 15.4 46 24 46z"
        />
        <path
          fill="#FBBC05"
          d="M11.3 28.2c-.5-1.4-.8-2.8-.8-4.2s.3-2.9.8-4.2l-7-5.4C2.8 17.3 2 20.5 2 24s.8 6.7 2.3 9.6l7-5.4z"
        />
        <path
          fill="#EA4335"
          d="M24 10.4c4.2 0 7 1.8 8.6 3.3l6-5.9C34.8 4.2 29.9 2 24 2 15.4 2 7.9 7 4.3 14.4l7 5.4C13.1 14.3 18.1 10.4 24 10.4z"
        />
      </svg>
      Masuk dengan Google
      {!googleEnabled && (
        <span className="rounded-full bg-teks/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-teks-kedua uppercase">
          Segera
        </span>
      )}
    </button>
  )
}
