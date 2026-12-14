import { NavLink } from 'react-router'
import {
  AlertTriangle,
  Briefcase,
  FolderTree,
  Images,
  LayoutDashboard,
  MessageSquare,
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
  lencana?: string
}

const menuAdmin: Menu[] = [
  { to: '/admin', label: 'Ringkasan', Ikon: LayoutDashboard },
  { to: '/admin/verifikasi', label: 'Verifikasi', Ikon: ShieldCheck },
  { to: '/admin/sengketa', label: 'Sengketa', Ikon: AlertTriangle },
  { to: '/admin/kategori', label: 'Kategori', Ikon: FolderTree },
  { to: '/admin/pengguna', label: 'Pengguna', Ikon: Users },
  { to: '/admin/pengaturan', label: 'Pengaturan', Ikon: Settings, hanyaSuperAdmin: true },
]

const menuPelanggan: Menu[] = [
  { to: '/dashboard', label: 'Ringkasan', Ikon: LayoutDashboard },
  { to: '/pesan', label: 'Percakapan', Ikon: MessageSquare },
]

const menuPenyedia: Menu[] = [
  { to: '/penyedia/dashboard', label: 'Ringkasan', Ikon: LayoutDashboard },
  { to: '/pesan', label: 'Percakapan', Ikon: MessageSquare },
  { to: '/penyedia/layanan', label: 'Layanan saya', Ikon: Briefcase },
  { to: '/penyedia/portofolio', label: 'Portofolio', Ikon: Images },
  { to: '/penyedia/verifikasi', label: 'Verifikasi', Ikon: ShieldCheck },
]

interface Props {
  peran: Role
  /** Status verifikasi penyedia; menentukan lencana "Perlu" di menu. */
  statusVerifikasi?: string | null
  /** Ada tidaknya profil jasa. Menentukan kelompok menu mana yang muncul. */
  punyaProfilJasa?: boolean
  /**
   * Niat akun saat mendaftar. Sidebar dirender dari ini, bukan dari `peran`:
   * `role` selalu `user` untuk pelanggan maupun pembuat jasa, jadi memakai
   * `role` membuat kedua jenis akun melihat menu yang sama persis.
   */
  tipeAkun?: 'customer' | 'provider'
  onNavigasi?: () => void
}

function Kelompok({
  judul,
  menu,
  akar,
  onNavigasi,
}: {
  judul: string
  menu: Menu[]
  akar: string
  onNavigasi?: () => void
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="mt-2 mb-1 px-2.5 text-[10px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
        {judul}
      </p>

      {menu.map((m) => (
        <NavLink
          key={m.to}
          to={m.to}
          end={m.to === akar}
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
          <span className="min-w-0 flex-1 truncate">{m.label}</span>
          {m.lencana && (
            <span className="shrink-0 rounded-full bg-amber/12 px-1.5 py-0.5 text-[9px] font-semibold text-amber-teks ring-1 ring-amber/35 ring-inset">
              {m.lencana}
            </span>
          )}
        </NavLink>
      ))}
    </div>
  )
}

export function Sidebar({
  peran,
  statusVerifikasi,
  punyaProfilJasa,
  tipeAkun,
  onNavigasi,
}: Props) {
  const menu = menuAdmin.filter((m) => !m.hanyaSuperAdmin || peran === 'super_admin')
  const perluVerifikasi = statusVerifikasi !== 'disetujui'

  const menuPenyediaDenganLencana = menuPenyedia.map((m) =>
    m.to === '/penyedia/verifikasi' && perluVerifikasi ? { ...m, lencana: 'Perlu' } : m,
  )

  // Penjual = akun yang mendaftar sebagai pembuat jasa ATAU yang sudah punya
  // profil jasa. Pemeriksaan profil menampung akun lama yang dibuat sebelum
  // tipe akun dicatat.
  const penjual = tipeAkun === 'provider' || punyaProfilJasa === true

  // Staf (admin/super admin) hanya melihat menu admin. Akun admin dicatat
  // sebagai `account_type=customer` dan tidak punya profil jasa, jadi tanpa
  // gerbang ini sidebar-nya ikut menampilkan kelompok "Sebagai pelanggan" —
  // menu yang bukan pekerjaannya.
  const staf = peran === 'admin' || peran === 'super_admin'

  return (
    <nav aria-label="Menu dasbor" className="flex h-full flex-col gap-1 overflow-y-auto p-3">
      {staf && (
        <Kelompok
          judul={peran === 'super_admin' ? 'Super admin' : 'Admin'}
          menu={menu}
          akar="/admin"
          onNavigasi={onNavigasi}
        />
      )}

      {/* Satu kelompok saja, ditentukan tipe akun. Sebelumnya kelompok pelanggan
          selalu dirender, jadi akun pembuat jasa melihat dua kelompok sekaligus
          dan sidebar kedua jenis akun terlihat sama. */}
      {!staf &&
        (penjual ? (
          <Kelompok
            judul="Sebagai pembuat jasa"
            menu={menuPenyediaDenganLencana}
            akar="/penyedia/dashboard"
            onNavigasi={onNavigasi}
          />
        ) : (
          <Kelompok
            judul="Sebagai pelanggan"
            menu={menuPelanggan}
            akar="/dashboard"
            onNavigasi={onNavigasi}
          />
        ))}

      <p className="mono mt-auto px-2.5 pt-3 text-[10px] leading-relaxed text-teks-samar">
        {staf ? 'Akun staf' : penjual ? 'Akun pembuat jasa' : 'Akun pelanggan'}
        <br />
        Gelombang 2 · API nyata
      </p>
    </nav>
  )
}
