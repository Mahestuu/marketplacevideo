import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/ButtonLink'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-5 py-24 text-center">
      <p className="mono text-xs tracking-[0.2em] text-teks-samar uppercase">404</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-teks">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-sm text-teks-kedua">
        Alamat yang Anda buka tidak ada, atau sudah dipindahkan.
      </p>
      <ButtonLink to="/" className="mt-6">
        Kembali ke beranda
      </ButtonLink>
      {/* Tautan sekunder butuh pembeda dari paragraf di atasnya: warna aksen
          dan area sentuh 40px, bukan sekadar teks abu-abu tanpa state. */}
      <div className="mt-3 flex items-center justify-center gap-2 text-sm">
        <Link
          to="/kategori"
          className="inline-flex h-10 items-center rounded-lg px-3 font-medium text-utama transition-colors hover:bg-utama/8 dark:text-cyan dark:hover:bg-cyan/8"
        >
          Jelajahi kategori
        </Link>
        <span aria-hidden className="h-3 w-px bg-kaca-garis" />
        <Link
          to="/dashboard"
          className="inline-flex h-10 items-center rounded-lg px-3 font-medium text-utama transition-colors hover:bg-utama/8 dark:text-cyan dark:hover:bg-cyan/8"
        >
          Buka dasbor
        </Link>
      </div>
    </div>
  )
}
