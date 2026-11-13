import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Opsi {
  value: string
  label: string
}

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  opsi: Opsi[]
  galat?: string
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, opsi, galat, placeholder, className, id, ...sisa },
  ref,
) {
  const selectId = id ?? `select-${label.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-teks">
        {label}
      </label>

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={galat ? true : undefined}
          className={cn(
            'h-11 w-full appearance-none rounded-xl border bg-kaca/70 px-3.5 pr-10 text-sm text-teks',
            'backdrop-blur-md transition-colors duration-200',
            'focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama',
            'dark:focus:border-cyan dark:focus:outline-cyan',
            galat ? 'border-red-500/70' : 'border-kaca-garis',
            className,
          )}
          {...sisa}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {opsi.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-teks-samar"
        />
      </div>

      {galat && (
        <p className="text-xs font-medium text-red-600 dark:text-red-400">{galat}</p>
      )}
    </div>
  )
})
