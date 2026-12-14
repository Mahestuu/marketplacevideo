import { ButtonLink } from '@/components/ui/ButtonLink'

interface Props {
  judul: string
  keterangan: string
}

/** Halaman yang belum dibangun. Jujur soal statusnya, bukan pura-pura jadi. */
export function PlaceholderPage({ judul, keterangan }: Props) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-teks">
        {judul}
      </h1>
      <p className="mt-2 text-sm text-pretty text-teks-kedua">{keterangan}</p>
      <ButtonLink to="/" varian="kedua" ukuran="sm" className="mt-6">
        Kembali ke beranda
      </ButtonLink>
    </div>
  )
}
