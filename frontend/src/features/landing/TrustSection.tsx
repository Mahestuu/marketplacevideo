import { Check, X } from 'lucide-react'

const caraLama = [
  'Portofolio tidak bisa diverifikasi — siapa pun bisa mengaku',
  'Harga ditebak di DM, revisi jadi bahan debat',
  'Tidak ada tempat mengadu ketika pekerjaan berhenti',
  'Bukti percakapan hilang bersama chat-nya',
]

const diSini = [
  'Portofolio terbaca, penyedia dicek identitas dan rekeningnya',
  'Penawaran tertulis: harga, tenggat, revisi, cakupan',
  'Jalur lapor resmi dengan keputusan yang tercatat',
  'Percakapan tersimpan dan bisa dirujuk saat sengketa',
]

export function TrustSection() {
  return (
    <section id="kenapa" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-xl">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
          Kenapa di sini
        </p>
        <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
          Yang berubah ketika ada yang mencatat
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* cara lama — permukaan pudar */}
        <div className="rounded-[var(--radius)] border border-dashed border-teks/15 bg-teks/[0.02] p-5">
          <p className="mb-4 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
            Cara lama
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
            Di sini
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
        <span className="font-semibold text-amber-teks">Jujur saja:</span>
        platform ini tidak menahan uang Anda. Pembayaran mengalir langsung ke pembuat
        jasa; yang dijaga di sini adalah buktinya — penawaran tertulis, jejak status,
        dan percakapan yang bisa dirujuk.
      </p>
    </section>
  )
}
