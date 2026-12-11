import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Loader2, LogOut, Menu } from 'lucide-react'
import type { User } from '@/types'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Avatar } from '@/components/ui/Avatar'
import { useSesi } from '@/lib/sesi'

interface Props {
  judul: string
  user: User
  onBukaLaci?: () => void
}

export function Topbar({ judul, user, onBukaLaci }: Props) {
  const { keluar } = useSesi()
  const navigate = useNavigate()
  const [sedangKeluar, setSedangKeluar] = useState(false)

  const tanganiKeluar = async () => {
    try {
      setSedangKeluar(true)
      await keluar()
      navigate('/masuk')
    } catch {
      navigate('/masuk')
    } finally {
      setSedangKeluar(false)
    }
  }

  return (
    <header className="flex items-center gap-3 border-b border-kaca-garis px-3 py-2.5 sm:px-5">
      <button
        type="button"
        onClick={onBukaLaci}
        aria-label="Buka menu dasbor"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-kaca-garis text-teks lg:hidden"
      >
        <Menu size={16} aria-hidden />
      </button>

      <h1 className="min-w-0 flex-1 truncate text-[17px] font-extrabold tracking-[-0.02em] text-teks">
        {judul}
      </h1>

      <ThemeToggle />

      <div className="hidden items-center gap-2 sm:flex">
        <Avatar name={user.name} size="sm" />
        <div className="leading-tight">
          <p className="text-[12px] font-semibold text-teks">{user.name}</p>
          <p className="text-[10px] text-teks-samar">{user.email}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={tanganiKeluar}
        disabled={sedangKeluar}
        aria-label="Keluar dari dasbor"
        title="Keluar dari akun"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-teks-samar transition-colors hover:bg-teks/5 hover:text-teks disabled:opacity-50"
      >
        {sedangKeluar ? (
          <Loader2 size={15} className="animate-spin" aria-hidden />
        ) : (
          <LogOut size={15} aria-hidden />
        )}
      </button>
    </header>
  )
}
