import { FileText, MessagesSquare, Search } from 'lucide-react'

const langkah = [
  {
    nomor: '01',
    judul: 'Lihat hasil kerjanya',
    Ikon: Search,
    isi: 'Buka profil editor, lihat contoh karya dan layanan yang dia pasang. Jumlah order selesai dan ulasan juga kelihatan.',
    catatan: 'Semua kebaca sebelum Anda bayar.',
  },
  {
    nomor: '02',
    judul: 'Minta penawaran',
    Ikon: FileText,
    isi: 'Ceritakan kebutuhan Anda di chat. Editor balas dengan harga, tenggat, jumlah revisi, dan apa yang dikerjakan. Cocok, tinggal setujui.',
    catatan: 'Isinya terkunci setelah disetujui.',
  },
  {
    nomor: '03',
    judul: 'Tunggu dan terima hasilnya',
    Ikon: MessagesSquare,
    isi: 'Hasil dikirim sebagai tautan. Revisi dihitung, tenggat ikut mundur kalau Anda minta revisi. Kalau ada masalah, buka sengketa.',
    catatan: 'Riwayatnya tersimpan semua.',
  },
]

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-xl">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
          Cara pesan
        </p>
        <h2 className="text-[clamp(1.35rem,4vw,2rem)] leading-tight font-extrabold tracking-[-0.02em] text-balance text-teks">
          Tiga langkah, dari cari sampai terima video
        </h2>
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {langkah.map((l, i) => (
          <li
            key={l.nomor}
            data-testid="langkah"
            className="kaca relative flex flex-col gap-3 p-5"
          >
            <div className="flex items-center gap-3">
              <span className="mono text-[11px] font-semibold text-teks-samar">
                {l.nomor}
              </span>
              <span className="h-px flex-1 bg-kaca-garis" />
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-utama/10 text-utama-teks dark:bg-cyan/10 dark:text-cyan">
                <l.Ikon size={15} aria-hidden />
              </span>
            </div>

            <h3 className="text-[15px] font-bold text-teks">{l.judul}</h3>

            <p className="text-[13px] leading-relaxed text-teks-kedua">{l.isi}</p>

            <p className="mono mt-auto border-t border-kaca-garis pt-3 text-[10px] leading-relaxed text-teks-samar">
              {l.catatan}
            </p>

            {i < langkah.length - 1 && (
              <span
                aria-hidden
                className="absolute top-1/2 -right-4 hidden h-px w-4 bg-gradient-to-r from-utama/60 to-utama/10 md:block dark:from-cyan/60 dark:to-cyan/10"
              />
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
