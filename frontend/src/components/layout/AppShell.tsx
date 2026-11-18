import { useEffect, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { Role, User } from '@/types'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

interface Props {
  peran: Role
  judul: string
  user: User
  /** Diteruskan ke Sidebar untuk lencana "Perlu" di menu verifikasi. */
  statusVerifikasi?: string | null
  /** Ada tidaknya profil jasa; menentukan menu mana yang muncul. */
  punyaProfilJasa?: boolean
  /** Tipe akun saat mendaftar; menentukan menu mana yang dirender. */
  tipeAkun?: 'customer' | 'provider'
  children: ReactNode
}

export function AppShell({
  peran,
  judul,
  user,
  statusVerifikasi,
  punyaProfilJasa,
  tipeAkun,
  children,
}: Props) {
  const [laciBuka, setLaciBuka] = useState(false)

  useEffect(() => {
    if (!laciBuka) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLaciBuka(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [laciBuka])

  return (
    <div className="kisi-latar flex min-h-dvh">
      {/* sidebar tetap, >=1024px */}
      <aside className="hidden w-56 shrink-0 border-r border-kaca-garis bg-kaca/60 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar
            peran={peran}
            statusVerifikasi={statusVerifikasi}
            punyaProfilJasa={punyaProfilJasa}
            tipeAkun={tipeAkun}
          />
        </div>
      </aside>

      {/* laci, <1024px */}
      {laciBuka && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu dasbor"
            onClick={() => setLaciBuka(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative h-full w-64 border-r border-kaca-garis bg-[var(--latar-ke)]">
            <div className="flex items-center justify-between border-b border-kaca-garis px-3 py-2.5">
              <p className="text-[13px] font-bold text-teks">Menu</p>
              <button
                type="button"
                onClick={() => setLaciBuka(false)}
                aria-label="Tutup menu dasbor"
                className="grid h-8 w-8 place-items-center rounded-lg text-teks-samar hover:bg-teks/5 hover:text-teks"
              >
                <X size={15} aria-hidden />
              </button>
            </div>
            <Sidebar
              peran={peran}
              statusVerifikasi={statusVerifikasi}
              punyaProfilJasa={punyaProfilJasa}
              tipeAkun={tipeAkun}
              onNavigasi={() => setLaciBuka(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 bg-[var(--latar-dari)]/85 backdrop-blur-xl">
          <Topbar judul={judul} user={user} onBukaLaci={() => setLaciBuka(true)} />
        </div>

        <main className="flex-1 p-3 sm:p-5">{children}</main>
      </div>
    </div>
  )
}
