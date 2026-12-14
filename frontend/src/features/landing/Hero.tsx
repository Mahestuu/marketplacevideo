import { Link } from 'react-router'
import { BadgeCheck, Clapperboard, Play, ShieldCheck, Sparkles } from 'lucide-react'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { formatRupiah } from '@/lib/format'
import type { Service } from '@/types'
import { useLayanan } from '@/lib/data'

const statistik = [
  { nilai: 'Terverifikasi', label: 'Identitas editor dicek admin' },
  { nilai: 'Tertulis', label: 'Harga dan tenggat disepakati di awal' },
  { nilai: 'Tersimpan', label: 'Chat jadi bukti kalau ada masalah' },
]

/* ---------- empat modul bukti yang ditambatkan ---------- */

function ModulPerbandingan() {
  return (
    <div className="kaca kartu-angkat p-3.5">
      <p className="mb-2.5 text-[10px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
        Kalau tanpa penawaran
      </p>
      <div className="flex flex-col gap-2 text-[11px]">
        <div className="flex items-start gap-2 rounded-lg bg-teks/[0.04] px-2.5 py-1.5">
          <span aria-hidden className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teks-samar" />
          <span className="text-teks-kedua">Harga masih kira-kira, revisi tidak jelas</span>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-emerald/10 px-2.5 py-1.5 ring-1 ring-emerald/25 ring-inset">
          <span aria-hidden className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
          <span className="font-medium text-teks">
            Harga, tenggat, dan revisi sudah tertulis
          </span>
        </div>
      </div>
    </div>
  )
}

function ModulTerverifikasi() {
  return (
    <div className="kaca kartu-angkat flex items-center gap-3 p-3.5">
      <span className="relative grid h-11 w-11 shrink-0 place-items-center">
        <span
          aria-hidden
          className="denyut absolute inset-0 rounded-full ring-2 ring-cyan/40"
        />
        <span
          aria-hidden
          className="absolute inset-1.5 rounded-full ring-1 ring-cyan/25"
        />
        <ShieldCheck size={18} className="relative text-cyan-teks" aria-hidden />
      </span>
      <div>
        <p className="text-[11px] font-semibold text-teks">Editor terverifikasi</p>
        <p className="mono text-[10px] text-teks-samar">identitas dan rekening diperiksa</p>
      </div>
    </div>
  )
}

function ModulAlur() {
  return (
    <div className="kaca kartu-angkat p-3.5">
      <p className="mb-2.5 text-[10px] font-semibold tracking-[0.06em] text-teks-samar uppercase">
        Urutan yang tercatat
      </p>
      <ol className="flex flex-col gap-1.5 text-[11px]">
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-purple" />
          <span className="text-teks-kedua">Brief dikirim, penawaran disepakati</span>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
          <span className="text-teks-kedua">Transfer dikonfirmasi editor</span>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
          <span className="text-teks-kedua">Hasil dikirim lalu disetujui</span>
        </li>
      </ol>
    </div>
  )
}

function ModulHub() {
  return (
    <div className="kaca kartu-angkat flex items-center gap-3 p-3.5">
      <span className="relative grid h-11 w-11 shrink-0 place-items-center">
        <span
          aria-hidden
          className="denyut absolute inset-0 rounded-full ring-2 ring-purple/40"
        />
        <Sparkles size={17} className="relative text-purple-teks" aria-hidden />
      </span>
      <div>
        <p className="text-[11px] font-semibold text-teks">Siap mulai</p>
        <p className="mono text-[10px] text-teks-samar">menerima order baru</p>
      </div>
    </div>
  )
}

/* ---------- panel bukti: kartu penawaran ---------- */

function PanelPenawaran({ contoh }: { contoh: Service | undefined }) {
  if (!contoh) {
    return (
      <div className="panel-bukti p-4 pb-5">
        <div className="mb-3 flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-2 rounded-full bg-red-400/70" />
          <span aria-hidden className="h-2 w-2 rounded-full bg-amber-400/70" />
          <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400/70" />
          <span className="mono ml-1 text-[9px] tracking-[0.14em] text-slate-400 uppercase">
            penawaran
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Belum ada penawaran. Begitu ada editor yang mengirim, penawarannya muncul di sini.
        </p>
      </div>
    )
  }

  return (
    <div className="panel-bukti p-4 pb-5">
      <div className="mb-3 flex items-center gap-1.5">
        <span aria-hidden className="h-2 w-2 rounded-full bg-red-400/70" />
        <span aria-hidden className="h-2 w-2 rounded-full bg-amber-400/70" />
        <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400/70" />
        <span aria-hidden className="denyut ml-1.5 h-1.5 w-1.5 rounded-full bg-cyan-terang" />
        <span className="mono ml-1 text-[9px] tracking-[0.14em] text-slate-400 uppercase">
          penawaran
        </span>
      </div>

      <p className="mb-3 line-clamp-2 text-left text-xs leading-snug font-semibold text-slate-100">
        {contoh.title}
      </p>

      <dl className="mono flex flex-col gap-1.5 text-[11px]">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">harga</dt>
          <dd className="font-medium text-cyan-terang">
            {formatRupiah(contoh.priceFrom)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">pengerjaan</dt>
          <dd className="text-slate-100">{contoh.deliveryDays} hari</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">revisi</dt>
          <dd className="text-slate-100">{contoh.revisions}×</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">status</dt>
          <dd className="text-emerald-300">tertulis</dd>
        </div>
      </dl>
    </div>
  )
}

/* ---------- hero ---------- */

export function Hero() {
  const { data } = useLayanan({ sort: 'populer' })
  const contoh = data?.[0]

  return (
    <section className="relative mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 xl:pt-12">
      {/* simpul tengah dan garis keempat modul — hanya di xl */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
        <span className="absolute top-1/2 left-1/2 h-px w-[30%] -translate-x-full bg-gradient-to-l from-utama/30 to-transparent" />
        <span className="absolute top-1/2 left-1/2 h-px w-[30%] translate-x-0 bg-gradient-to-r from-utama/30 to-transparent" />
        <span className="absolute top-1/2 left-1/2 h-[42%] w-px -translate-x-1/2 -translate-y-full bg-gradient-to-t from-utama/25 to-transparent" />
        <span className="absolute top-1/2 left-1/2 h-[42%] w-px -translate-x-1/2 bg-gradient-to-b from-utama/25 to-transparent" />
      </div>

      <div className="relative grid gap-5 xl:grid-cols-[1fr_minmax(0,32rem)_1fr] xl:items-start xl:gap-8 xl:pt-6">
        {/* kolom kiri */}
        <div className="order-2 flex flex-col gap-4 sm:grid sm:grid-cols-2 xl:order-1 xl:mt-10 xl:flex xl:flex-col">
          <ModulPerbandingan />
          <ModulAlur />
        </div>

        {/* tengah */}
        <div className="order-1 text-center xl:order-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-kaca-garis bg-kaca/70 px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-teks-kedua backdrop-blur-md">
            <Clapperboard size={12} aria-hidden className="text-utama dark:text-cyan" />
            EVICOMP · Editing Video Composite
          </span>

          <h1 className="mt-4 text-[clamp(1.75rem,6.5vw,3.25rem)] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance text-teks">
            Cari editor video yang hasil kerjanya bisa Anda lihat dulu
          </h1>

          <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-teks-kedua">
            Harga, tenggat, dan revisi disepakati tertulis sebelum kerja mulai.
            Kalau ada yang meleset, percakapannya masih ada.
          </p>

          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
            <ButtonLink to="/kategori">
              <Play size={15} aria-hidden />
              Lihat editor
            </ButtonLink>
            <ButtonLink to="/daftar?peran=penyedia" varian="kedua">
              Pasang jasa Anda
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center sm:gap-5">
            {statistik.map((s) => (
              <li
                key={s.label}
                data-testid="hero-stat"
                className="flex w-full max-w-xs items-start gap-2 text-left sm:w-auto sm:max-w-none"
              >
                <BadgeCheck
                  size={14}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-emerald-teks"
                />
                <span className="text-[11px] leading-tight text-teks-kedua">
                  <span className="font-semibold text-teks">{s.nilai}</span> · {s.label}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 xl:hidden">
            <PanelPenawaran contoh={contoh} />
          </div>
        </div>

        {/* kolom kanan */}
        <div className="order-3 flex flex-col gap-4 sm:grid sm:grid-cols-2 xl:flex xl:flex-col">
          <div className="hidden xl:block">
            <PanelPenawaran contoh={contoh} />
          </div>
          <ModulTerverifikasi />
          <ModulHub />
        </div>
      </div>

      <p className="mt-12 text-center text-xs text-teks-samar">
        Uang dikirim langsung ke editor. Platform menyimpan catatan
        kesepakatannya.{' '}
        <Link to="/ketentuan" className="underline hover:text-teks-kedua">
          Lihat ketentuan
        </Link>
      </p>
    </section>
  )
}
