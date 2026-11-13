import { ArrowRight, BadgeCheck, FolderOpen, History } from 'lucide-react'
import { ButtonLink } from '@/components/ui/ButtonLink'

const keuntungan = [
  {
    Ikon: FolderOpen,
    judul: 'Portofolio permanen',
    isi: 'Karya Anda menempel di profil, bukan tenggelam di unggahan lama. Setiap layanan punya halamannya sendiri.',
  },
  {
    Ikon: History,
    judul: 'Rekam jejak yang bekerja untuk Anda',
    isi: 'Order selesai, rating, dan sengketa yang dimenangkan terlihat oleh calon pemesan. Kerja bagus menumpuk jadi reputasi.',
  },
  {
    Ikon: BadgeCheck,
    judul: 'Penawaran yang bisa dirujuk',
    isi: 'Penawaran tertulis melindungi Anda juga: cakupan kerja jelas, revisi dihitung, dan permintaan di luar itu jadi order baru.',
  },
]

export function ProviderCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="kaca relative overflow-hidden p-6 sm:p-9">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-purple/10 blur-3xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-purple-teks uppercase">
              Untuk pembuat jasa
            </p>
            <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
              Kerja Anda layak punya bukti, bukan cuma tangkapan layar
            </h2>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-pretty text-teks-kedua">
              Daftar gratis. Verifikasi identitas sekali, lalu setiap order yang selesai
              menambah rekam jejak yang bisa Anda tunjukkan ke calon pemesan berikutnya.
            </p>

            <ButtonLink to="/daftar?peran=penyedia" className="mt-5">
              Tawarkan jasa Anda
              <ArrowRight size={15} aria-hidden />
            </ButtonLink>
          </div>

          <ul className="flex flex-col gap-3">
            {keuntungan.map((k) => (
              <li key={k.judul} className="flex items-start gap-3 rounded-xl bg-teks/[0.03] p-3.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-purple/12 text-purple-teks">
                  <k.Ikon size={15} aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-teks">{k.judul}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-teks-kedua">
                    {k.isi}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
