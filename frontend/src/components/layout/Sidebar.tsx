import { NavLink } from 'react-router'
import {
  AlertTriangle,
  FolderTree,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/types'
import { cn } from '@/lib/cn'

interface Menu {
  to: string
  label: string
  Ikon: LucideIcon
  hanyaSuperAdmin?: boolean
}

const menuAdmin: Menu[] = [
  { to: '/admin', label: 'Ringkasan', Ikon: LayoutDashboard },
  { to: '/admin/verifikasi', label: 'Verifikasi', Ikon: ShieldCheck },
  { to: '/admin/sengketa', label: 'Sengketa', Ikon: AlertTriangle },
  { to: '/admin/kategori', label: 'Kategori', Ikon: FolderTree },
  { to: '/admin/pengguna', label: 'Pengguna', Ikon: Users },
  { to: '/admin/pengaturan', label: 'Pengaturan', Ikon: Settings, hanyaSuperAdmin: true },
]

interface Props {
  peran: Role
  onNavigasi?: () => void
}

export function Sidebar({ peran, onNavigasi }: Props) {
  const menu = menuAdmin.filter((m) => !m.hanyaSuperAdmin || peran === 'super_admin')

  return (
    <nav aria-label="Menu dasbor" className="flex h-full flex-col gap-1 p-3">
      <p className="mb-2 px-2.5 text-[10px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
        {peran === 'super_admin' ? 'Super admin' : 'Admin'}
      </p>

      {menu.map((m) => (
        <NavLink
          key={m.to}
          to={m.to}
          end={m.to === '/admin'}
          onClick={onNavigasi}
          className={({ isActive }) =>
            cn(
              'relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium',
              'transition-colors duration-200',
              isActive
                ? 'bg-utama/8 text-teks before:absolute before:top-1.5 before:bottom-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-utama dark:bg-cyan/8 dark:before:bg-cyan'
                : 'text-teks-kedua hover:bg-teks/[0.04] hover:text-teks',
            )
          }
        >
          <m.Ikon size={15} aria-hidden className="shrink-0" />
          {m.label}
        </NavLink>
      ))}

      <p className="mono mt-auto px-2.5 pt-3 text-[10px] leading-relaxed text-teks-samar">
        Gelombang 1
        <br />
        data contoh
      </p>
    </nav>
  )
}
