import { Link } from 'react-router'
import { Clapperboard } from 'lucide-react'
import { appName, appTagline, supportEmail } from '@/config/app'

const kolom = [
  {
    judul: 'Pasar',
    tautan: [
      { label: 'Jelajahi kategori', href: '/kategori' },
      { label: 'Cara kerja', href: '/#cara-kerja' },
      { label: 'Kenapa di sini', href: '/#kenapa' },
    ],
  },
  {
    judul: 'Untuk pembuat jasa',
    tautan: [
      { label: 'Tawarkan jasa', href: '/daftar?peran=penyedia' },
      { label: 'Verifikasi penyedia', href: '/#verifikasi' },
      { label: 'Aturan penawaran', href: '/ketentuan#penawaran' },
    ],
  },
  {
    judul: 'Bantuan',
    tautan: [
      { label: 'Cara menyelesaikan sengketa', href: '/ketentuan#sengketa' },
      { label: 'Ketentuan layanan', href: '/ketentuan' },
      { label: 'Kebijakan privasi', href: '/privasi' },
    ],
  },
]

export function PublicFooter() {
  return (
    <footer className="mt-24 border-t border-kaca-garis bg-kaca/50 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-utama text-white dark:bg-cyan dark:text-slate-950">
                <Clapperboard size={15} aria-hidden />
              </span>
              <span className="text-sm font-bold text-teks">{appName}</span>
            </div>
            <p className="mt-3 max-w-[26ch] text-xs leading-relaxed text-teks-kedua">
              {appTagline}. Penawaran tertulis, percakapan tersimpan, dan
              penyedia yang diverifikasi.
            </p>
          </div>

          {kolom.map((k) => (
            <div key={k.judul}>
              <p className="mb-3 text-[11px] font-semibold tracking-[0.05em] text-teks-samar uppercase">
                {k.judul}
              </p>
              <ul className="flex flex-col gap-2">
                {k.tautan.map((t) => (
                  <li key={t.href}>
                    <Link
                      to={t.href}
                      className="text-xs text-teks-kedua transition-colors hover:text-teks"
                    >
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-kaca-garis pt-6 text-xs text-teks-samar sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {appName}. Platform tidak memegang uang;
            platform memegang bukti.
          </p>
          <a href={`mailto:${supportEmail}`} className="hover:text-teks">
            {supportEmail}
          </a>
        </div>
      </div>
    </footer>
  )
}
