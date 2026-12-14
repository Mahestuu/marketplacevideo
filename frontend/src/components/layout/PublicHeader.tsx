import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { Menu, X, Clapperboard, LogOut } from 'lucide-react'
import { appName, appTagline } from '@/config/app'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { cn } from '@/lib/cn'
import { useSesi } from '@/lib/sesi'
import { tujuanSetelahMasuk } from '@/lib/rute'

const tautanJangkar = [
  { href: '/#jelajahi', label: 'Jelajahi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#kenapa', label: 'Kenapa di sini' },
]

export function PublicHeader() {
  const [buka, setBuka] = useState(false)
  const { pengguna, keluar } = useSesi()
  const navigate = useNavigate()

  const tanganiKeluar = async () => {
    setBuka(false)
    await keluar()
    navigate('/masuk')
  }

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 sm:top-6">
      <div className="kaca flex items-center gap-2 px-3 py-2 sm:px-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-full pr-1 text-teks"
          onClick={() => setBuka(false)}
        >
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-utama text-white dark:bg-cyan dark:text-slate-950">
            <Clapperboard size={15} aria-hidden />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="text-sm font-bold tracking-[-0.01em]">{appName}</span>
            <span className="mt-1 text-[9.5px] font-medium tracking-[0.04em] text-teks-samar uppercase">
              {appTagline}
            </span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {tautanJangkar.map((t) => (
            <a
              key={t.href}
              href={t.href}
              className="rounded-full px-2.5 py-1.5 text-[13px] font-medium text-teks-kedua transition-colors hover:bg-teks/5 hover:text-teks"
            >
              {t.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />

          {pengguna ? (
            <>
              <ButtonLink ukuran="sm" to={tujuanSetelahMasuk(pengguna)} className="hidden sm:inline-flex">
                Dasbor
              </ButtonLink>
              <button
                type="button"
                onClick={tanganiKeluar}
                aria-label="Keluar akun"
                title="Keluar akun"
                className="hidden h-8 w-8 items-center justify-center rounded-full text-teks-samar hover:bg-teks/5 hover:text-teks sm:inline-flex"
              >
                <LogOut size={14} aria-hidden />
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/masuk"
                className="hidden rounded-full px-3 py-1.5 text-[13px] font-semibold text-teks-kedua transition-colors hover:text-teks sm:inline-flex"
              >
                Masuk
              </NavLink>

              <ButtonLink ukuran="sm" to="/daftar" className="hidden sm:inline-flex">
                Mulai
              </ButtonLink>
            </>
          )}

          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            aria-expanded={buka}
            aria-controls="menu-publik"
            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
            className="grid h-9 w-9 place-items-center rounded-full border border-kaca-garis text-teks md:hidden"
          >
            {buka ? <X size={16} aria-hidden /> : <Menu size={16} aria-hidden />}
          </button>
        </div>
      </div>

      <div
        id="menu-publik"
        hidden={!buka}
        className={cn('kaca mt-2 flex flex-col gap-1 p-3 md:hidden')}
      >
        {tautanJangkar.map((t) => (
          <a
            key={t.href}
            href={t.href}
            onClick={() => setBuka(false)}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-teks-kedua hover:bg-teks/5 hover:text-teks"
          >
            {t.label}
          </a>
        ))}
        <div className="my-1 h-px bg-kaca-garis" />
        {pengguna ? (
          <>
            <Link
              to={tujuanSetelahMasuk(pengguna)}
              onClick={() => setBuka(false)}
              className="rounded-xl bg-utama px-3 py-2.5 text-center text-sm font-semibold text-white dark:bg-cyan dark:text-slate-950"
            >
              Ke Dasbor
            </Link>
            <button
              type="button"
              onClick={tanganiKeluar}
              className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-teks/5"
            >
              Keluar
            </button>
          </>
        ) : (
          <>
            <Link
              to="/masuk"
              onClick={() => setBuka(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-teks-kedua hover:bg-teks/5 hover:text-teks"
            >
              Masuk
            </Link>
            <Link
              to="/daftar"
              onClick={() => setBuka(false)}
              className="rounded-xl bg-utama px-3 py-2.5 text-center text-sm font-semibold text-white dark:bg-cyan dark:text-slate-950"
            >
              Mulai
            </Link>
          </>
        )}
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-sm text-teks-kedua">Tema</span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
