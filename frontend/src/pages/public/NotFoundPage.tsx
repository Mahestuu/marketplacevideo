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
      <Link to="/kategori" className="mt-4 text-sm text-teks-kedua hover:underline">
        Jelajahi kategori
      </Link>
    </div>
  )
}
