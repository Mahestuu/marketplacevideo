import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  open: boolean
  onClose: () => void
  judul: string
  children: ReactNode
  lebar?: 'md' | 'lg'
}

export function Dialog({ open, onClose, judul, children, lebar = 'md' }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onCancel = (e: Event) => {
      e.preventDefault()
      onClose()
    }
    el.addEventListener('cancel', onCancel)
    return () => el.removeEventListener('cancel', onCancel)
  }, [onClose])

  return (
    <dialog
      ref={ref}
      className={cn(
        'kaca m-auto w-[calc(100%-2rem)] p-0 text-teks',
        'backdrop:bg-black/50 backdrop:backdrop-blur-sm',
        lebar === 'lg' ? 'max-w-2xl' : 'max-w-lg',
      )}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="flex items-start justify-between gap-4 border-b border-kaca-garis p-5">
        <h2 className="text-lg font-bold text-teks">{judul}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="rounded-full p-1.5 text-teks-samar transition-colors hover:bg-teks/8 hover:text-teks"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}
