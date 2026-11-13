import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  angkat?: boolean
  tanpaPadding?: boolean
}

export function Card({
  children,
  angkat = false,
  tanpaPadding = false,
  className,
  ...sisa
}: Props) {
  return (
    <div
      className={cn(
        'kaca',
        angkat && 'kartu-angkat',
        !tanpaPadding && 'p-5 sm:p-6',
        className,
      )}
      {...sisa}
    >
      {children}
    </div>
  )
}
