import { ArrowRight, BadgeCheck, FolderOpen, History } from 'lucide-react'
import { ButtonLink } from '@/components/ui/ButtonLink'

const keuntungan = [
  {
    Ikon: FolderOpen,
    judul: 'Profil yang tidak tenggelam',
    isi: 'Karya Anda menetap di profil. Tiap layanan punya halaman sendiri yang bisa dibagikan ke siapa saja.',
  },
  {
    Ikon: History,
    judul: 'Reputasi yang terbaca',
    isi: 'Jumlah order selesai, ulasan, dan sengketa yang Anda menangkan tampil di profil. Makin lama bekerja, makin gampang orang percaya.',
  },
  {
    Ikon: BadgeCheck,
    judul: 'Batas kerja yang jelas',
    isi: 'Penawaran tertulis juga melindungi Anda. Cakupan kerja tertulis, revisi dihitung, permintaan di luar itu jadi order baru.',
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
              Untuk editor
            </p>
            <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
              Punya ruang untuk menunjukkan hasil kerja
            </h2>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-pretty text-teks-kedua">
              Daftar tidak dipungut biaya. Kirim identitas sekali untuk verifikasi,
              lalu setiap order yang rampung menambah catatan di profil Anda.
            </p>

            <ButtonLink to="/daftar?peran=penyedia" className="mt-5">
              Buka profil editor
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
