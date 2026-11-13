import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/ButtonLink'

export function FinalCta() {
  return (
    <section className="relative overflow-hidden px-4 py-20 sm:px-6">
      {/* pendar radial biru */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-[min(90vw,40rem)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse, var(--utama-pendar), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-xl text-center">
        <h2 className="text-[clamp(1.5rem,5vw,2.25rem)] leading-[1.15] font-extrabold tracking-[-0.03em] text-balance text-teks">
          Video berikutnya dimulai dengan penawaran yang jelas
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-pretty text-teks-kedua">
          Gratis untuk mencari dan membandingkan. Anda hanya membayar pembuat jasa,
          dan semuanya tercatat sejak penawaran pertama.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
          <ButtonLink to="/kategori">
            Cari pembuat video
            <ArrowRight size={15} aria-hidden />
          </ButtonLink>
          <ButtonLink to="/daftar" varian="kedua">
            Buat akun gratis
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
