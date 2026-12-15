import { Check, X } from 'lucide-react'

const caraLama = [
  'Harga disebut di chat, lalu berubah di tengah jalan',
  'Revisi tidak dihitung, jadi debatnya tidak habis',
  'Tidak ada catatan kalau hasilnya meleset',
]

const diSini = [
  'Harga, tenggat, dan revisi ditulis di penawaran',
  'Chat tersimpan, bisa dibuka lagi kalau perlu',
  'Sengketa diputus admin, alasannya ditulis',
]

export function TrustSection() {
  return (
    <section id="kenapa" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-xl">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
          Bedanya
        </p>
        <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
          Kalau pesan lewat chat pribadi
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* cara lama — permukaan pudar */}
        <div className="rounded-[var(--radius)] border border-dashed border-teks/15 bg-teks/[0.02] p-5">
          <p className="mb-4 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
            Tanpa penawaran
          </p>
          <ul className="flex flex-col gap-3">
            {caraLama.map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-red-500/12 text-red-600 dark:text-red-400">
                  <X size={10} aria-hidden strokeWidth={3} />
                </span>
                <span className="text-[13px] leading-relaxed text-teks-kedua">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* di sini — kaca disorot */}
        <div className="kaca relative overflow-hidden p-5 ring-1 ring-emerald/20">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-emerald/8 blur-2xl"
          />
          <p className="mb-4 text-[11px] font-semibold tracking-[0.06em] text-emerald-teks uppercase">
            Dengan penawaran
          </p>
          <ul className="relative flex flex-col gap-3">
            {diSini.map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald/15 text-emerald-teks">
                  <Check size={10} aria-hidden strokeWidth={3} />
                </span>
                <span className="text-[13px] leading-relaxed text-teks">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* baris jujur — wajib */}
      <p className="mt-6 mb-2 flex flex-wrap items-center gap-2 rounded-xl border border-amber/25 bg-amber/[0.06] px-4 py-3.5 text-[12px] leading-relaxed text-teks-kedua">
        <span className="font-semibold text-amber-teks">Uangnya tidak lewat kami.</span>{' '}
        Anda transfer langsung ke editor. Yang kami simpan cuma catatan penawaran,
        riwayat status, dan percakapan.
      </p>
    </section>
  )
}
