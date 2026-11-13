import { appName } from '@/config/app'

/** GELOMBANG 1 TUGAS 5-9: halaman ini diganti hero dan section penuh. */
export function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <p className="mb-3 text-xs font-semibold tracking-[0.05em] text-teks-samar uppercase">
        Pasar jasa video pendek
      </p>
      <h1 className="text-[clamp(2rem,7vw,3.5rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance text-teks">
        Temukan pembuat short video yang bisa dipercaya
      </h1>
      <p className="mt-4 max-w-xl text-base text-pretty text-teks-kedua">
        {appName} belum punya hero lengkap. Halaman ini akan diisi pada Tugas 5.
      </p>
    </div>
  )
}
