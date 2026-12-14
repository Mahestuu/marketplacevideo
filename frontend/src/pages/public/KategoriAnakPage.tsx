import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ChevronRight, SearchX } from 'lucide-react'
import { useEditorKatalog, useKategoriInduk } from '@/lib/useKatalog'
import { KartuEditor } from '@/features/katalog/KartuEditor'
import { TabFormat, type NilaiTab } from '@/features/katalog/TabFormat'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import type { FormatVideo, UrutKatalog } from '@/types/katalog'

const PILIHAN_URUT: Array<{ nilai: UrutKatalog; label: string }> = [
  { nilai: 'terbukti', label: 'Paling terbukti' },
  { nilai: 'rating', label: 'Rating tertinggi' },
  { nilai: 'terbaru', label: 'Terbaru' },
  { nilai: 'termurah', label: 'Termurah' },
]

/**
 * Halaman /kategori/{induk}/{anak} — tab format lalu daftar editor.
 *
 * Keadaan kosong di sini yang paling mungkin ditemui: subkategori baru yang
 * belum punya editor. Itu bukan galat, dan halaman harus bilang begitu
 * sekaligus memberi jalan keluar — jadi editor pertama.
 */
export function KategoriAnakPage() {
  const { induk, anak } = useParams<{ induk: string; anak: string }>()
  const [tab, setTab] = useState<NilaiTab>('semua')
  const [urut, setUrut] = useState<UrutKatalog>('terbukti')

  const { data: kategori } = useKategoriInduk(induk)
  const sub = kategori?.children?.find((c) => c.slug === anak)

  const format: FormatVideo | undefined = tab === 'semua' ? undefined : tab
  const { data: editor, isLoading, isError } = useEditorKatalog({
    category: anak,
    format,
    sort: urut,
  })

  // Backend tidak mengirim format apa saja yang tersedia di satu subkategori,
  // jadi kedua tab selalu ditawarkan. Kalau salah satu kosong, halaman
  // mengatakannya dan menawarkan jalan kembali ke "Semua" — lebih baik
  // daripada menyembunyikan tab yang isinya tidak diketahui.
  const tersedia: Array<'short' | 'long'> = ['short', 'long']

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <nav aria-label="Remah roti" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-teks-samar">
        <Link to="/kategori" className="hover:text-teks">
          Kategori
        </Link>
        <ChevronRight size={13} aria-hidden />
        <Link to={`/kategori/${induk}`} className="hover:text-teks">
          {kategori?.name ?? '…'}
        </Link>
        <ChevronRight size={13} aria-hidden />
        <span className="text-teks-kedua">{sub?.name ?? anak}</span>
      </nav>

      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-teks md:text-3xl">{sub?.name ?? anak}</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-teks-kedua">
          Editor yang biasa menggarap jenis video ini. Buka profilnya untuk melihat contoh hasil kerja.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <TabFormat nilai={tab} onUbah={setTab} tersedia={tersedia} />

        <label className="flex items-center gap-2 text-[13px] text-teks-kedua">
          <span className="sr-only">Urutkan editor</span>
          <select
            value={urut}
            onChange={(e) => setUrut(e.target.value as UrutKatalog)}
            className="min-h-10 rounded-xl border border-kaca-garis bg-kaca/70 px-3 text-[13px] text-teks backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
          >
            {PILIHAN_URUT.map((p) => (
              <option key={p.nilai} value={p.nilai}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      )}

      {isError && (
        <EmptyState
          judul="Editor gagal dimuat"
          keterangan="Server tidak merespons. Muat ulang halaman untuk mencoba lagi."
        />
      )}

      {editor && editor.length === 0 && (
        <EmptyState
          ikon={<SearchX size={28} aria-hidden />}
          judul="Belum ada editor di sini"
          keterangan={
            tab === 'semua'
              ? 'Belum ada yang menawarkan jasa untuk jenis video ini. Kalau Anda editor, Anda bisa jadi yang pertama.'
              : 'Tidak ada editor yang memasang format ini. Ganti ke tab Semua untuk melihat yang lain.'
          }
          aksi={
            tab === 'semua' ? (
              <Link
                to="/daftar?peran=penyedia"
                className="inline-flex min-h-10 items-center rounded-xl bg-utama px-4 text-sm font-semibold text-white dark:bg-cyan dark:text-slate-950"
              >
                Daftar sebagai editor
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setTab('semua')}
                className="inline-flex min-h-10 items-center rounded-xl border border-kaca-garis px-4 text-sm font-semibold text-teks"
              >
                Lihat semua format
              </button>
            )
          }
        />
      )}

      {editor && editor.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {editor.map((e) => (
            <KartuEditor key={e.username} editor={e} />
          ))}
        </div>
      )}
    </div>
  )
}
