import { appName, appVersion } from '@/config/app'

function App() {
  return (
    <main className="kisi-latar flex min-h-dvh flex-col justify-center px-5 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <p className="mb-3 text-xs font-semibold tracking-[0.05em] text-teks-kedua uppercase">
          Kerangka siap
        </p>
        <h1 className="text-[clamp(2rem,9vw,4rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance text-teks">
          {appName}
        </h1>
        <p className="mt-4 max-w-xl text-base text-pretty text-teks-kedua sm:text-lg">
          Pasar jasa video pendek. Tahap 1: sistem desain dan utilitas.
        </p>

        <div className="kaca kartu-angkat mt-10 p-5 sm:p-6">
          <p className="mono text-xs text-teks-kedua">versi {appVersion}</p>
          <p className="mt-2 text-sm text-teks-kedua">
            Token tema TrustLine aktif. Sakelar tema dipasang di Tugas 4.
          </p>
        </div>
      </div>
    </main>
  )
}

export default App
