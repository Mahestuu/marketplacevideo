import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  galat?: string
  petunjuk?: string
  ikon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, galat, petunjuk, ikon, className, id, ...sisa },
  ref,
) {
  const inputId = id ?? `input-${label.replace(/\s+/g, '-').toLowerCase()}`
  const galatId = galat ? `${inputId}-galat` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-teks">
        {label}
      </label>

      <div className="relative">
        {ikon && (
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-teks-samar">
            {ikon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={galat ? true : undefined}
          aria-describedby={galatId}
          className={cn(
            'h-11 w-full rounded-xl border bg-kaca/70 px-3.5 text-sm text-teks',
            'backdrop-blur-md transition-colors duration-200',
            'placeholder:text-teks-samar',
            // Border 1px saja terlalu tipis sebagai penanda fokus tunggal.
            // Cincin 3px memberi penanda yang terlihat tanpa menggeser tata letak.
            'focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama',
            'dark:focus:border-cyan dark:focus:outline-cyan',
            galat ? 'border-red-500/70' : 'border-kaca-garis',
            ikon && 'pl-10',
            className,
          )}
          {...sisa}
        />
      </div>

      {galat ? (
        <p id={galatId} className="text-xs font-medium text-red-600 dark:text-red-400">
          {galat}
        </p>
      ) : (
        petunjuk && <p className="text-xs text-teks-samar">{petunjuk}</p>
      )}
    </div>
  )
})
