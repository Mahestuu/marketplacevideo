import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  galat?: string
  petunjuk?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea(
  { label, galat, petunjuk, className, id, ...sisa },
  ref,
) {
  const areaId = id ?? `textarea-${label.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={areaId} className="text-sm font-medium text-teks">
        {label}
      </label>

      <textarea
        ref={ref}
        id={areaId}
        aria-invalid={galat ? true : undefined}
        className={cn(
          'min-h-28 w-full resize-y rounded-xl border bg-kaca/70 px-3.5 py-3 text-sm text-teks',
          'backdrop-blur-md transition-colors duration-200',
          'placeholder:text-teks-samar',
          'focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama',
          'dark:focus:border-cyan dark:focus:outline-cyan',
          galat ? 'border-red-500/70' : 'border-kaca-garis',
          className,
        )}
        {...sisa}
      />

      {galat ? (
        <p className="text-xs font-medium text-red-600 dark:text-red-400">{galat}</p>
      ) : (
        petunjuk && <p className="text-xs text-teks-samar">{petunjuk}</p>
      )}
    </div>
  )
})
