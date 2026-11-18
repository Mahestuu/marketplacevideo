import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { BadgeCheck, MapPin, Star, MessageSquare, AlertTriangle } from 'lucide-react'
import { useKaryaEditor, useProfilEditor } from '@/lib/usePenyedia'
import { useMulaiPercakapan } from '@/lib/usePercakapan'
import { useSesi } from '@/lib/sesi'
import { DindingKarya } from '@/features/katalog/DindingKarya'
import { TabFormat, type NilaiTab } from '@/features/katalog/TabFormat'
import { rupiah } from '@/features/katalog/KartuEditor'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

/**
 * Halaman /penyedia/{username} — pusat situs ini.
 *
 * Urutannya disengaja: header dulu (siapa orangnya, apakah terverifikasi),
 * lalu karya, baru layanan dan ulasan. Customer datang untuk melihat hasil
 * kerja, bukan membaca daftar harga.
 */
export function ProfilEditorPage() {
  const { username } = useParams<{ username: string }>()
  const [tab, setTab] = useState<NilaiTab>('semua')
  const [galat, setGalat] = useState<string | null>(null)

  const { pengguna } = useSesi()
  const mulai = useMulaiPercakapan()
  const pindah = useNavigate()

  const { data: profil, isLoading, isError } = useProfilEditor(username)
  const { data: karya } = useKaryaEditor(username, tab === 'semua' ? undefined : tab)

  // Membuka percakapan dengan diri sendiri ditolak server; menyembunyikan
  // tombolnya di sini hanya menghindarkan satu putaran yang pasti gagal.
  const sayaSendiri = Boolean(pengguna && profil && pengguna.id === profil.userId)

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="mt-4 h-8 w-56" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !profil) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <EmptyState
          judul="Editor tidak ditemukan"
          keterangan="Alamat profil ini mungkin salah, atau editornya sudah tidak aktif."
          aksi={
            <Link to="/kategori" className="text-sm font-semibold text-utama-teks underline">
              Jelajahi editor lain
            </Link>
          }
        />
      </div>
    )
  }

  const tersediaFormat: Array<'short' | 'long'> = ['short', 'long']

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      {/* Sampul: foto kalau ada, gradien kalau tidak. Bukan gambar rusak. */}
      <div className="relative overflow-hidden rounded-2xl border border-kaca-garis">
        {profil.coverUrl ? (
          <img
            src={profil.coverUrl}
            alt={`Sampul ${profil.displayName}`}
            className="aspect-[3/1] w-full object-cover"
          />
        ) : (
          <div
            data-testid="sampul-profil-kosong"
            className="aspect-[3/1] w-full bg-gradient-to-br from-utama/25 via-cyan/15 to-purple/20"
          />
        )}
      </div>

      <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-teks md:text-3xl">{profil.displayName}</h1>
            {profil.terverifikasi ? (
              <Badge tone="info">Terverifikasi</Badge>
            ) : (
              <Badge tone="netral">Belum terverifikasi</Badge>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-teks-kedua">
            {profil.city && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} aria-hidden />
                {profil.city}
              </span>
            )}
            {profil.reviewCount > 0 ? (
              <span className="mono inline-flex items-center gap-1">
                <Star size={13} aria-hidden className="text-amber" />
                {profil.ratingAvg.toFixed(1)} ({profil.reviewCount} ulasan)
              </span>
            ) : (
              <span>Belum ada ulasan</span>
            )}
            <span>{profil.ordersDone} order selesai</span>
            {typeof profil.jumlahKarya === 'number' && <span>{profil.jumlahKarya} karya</span>}
          </div>

          {profil.disputesLost > 0 && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-amber-teks">
              <AlertTriangle size={13} aria-hidden />
              Pernah kalah sengketa {profil.disputesLost} kali
            </p>
          )}

          {profil.bio && (
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-teks-kedua">{profil.bio}</p>
          )}

          {profil.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profil.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-teks/8 px-2.5 py-1 text-[12px] text-teks-kedua"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="shrink-0">
          {profil.hargaMulai !== null && profil.hargaMulai !== undefined && (
            <p className="mb-2 text-right text-[13px] text-teks-kedua">
              mulai <span className="mono font-semibold text-teks">{rupiah(profil.hargaMulai)}</span>
            </p>
          )}

          {sayaSendiri ? (
            <p className="max-w-[18rem] text-[11.5px] leading-relaxed text-teks-samar">
              Ini profil publik Anda. Percakapan dibuka dari sisi pelanggan.
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  mulai.mutate(
                    { providerId: profil.userId },
                    {
                      onSuccess: (hasil) => pindah(`/pesan/${hasil.code}`),
                      onError: (e) =>
                        setGalat(e instanceof Error ? e.message : 'Percakapan gagal dibuka.'),
                    },
                  )
                }
                disabled={mulai.isPending || !pengguna}
                title={pengguna ? undefined : 'Masuk dulu untuk memulai percakapan'}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-utama px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-cyan dark:text-slate-950"
              >
                <MessageSquare size={15} aria-hidden />
                {mulai.isPending ? 'Membuka…' : 'Mulai percakapan'}
              </button>

              {!pengguna && (
                <p className="mt-1.5 text-center text-[11px] text-teks-samar">
                  <Link to="/masuk" className="font-semibold text-utama-teks underline">
                    Masuk
                  </Link>{' '}
                  untuk mengobrol
                </p>
              )}

              {galat && (
                <p role="alert" className="mt-1.5 max-w-[18rem] text-[11px] text-red-700 dark:text-red-400">
                  {galat}
                </p>
              )}
            </>
          )}
        </div>
      </header>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-teks">Hasil kerja</h2>
          <TabFormat nilai={tab} onUbah={setTab} tersedia={tersediaFormat} />
        </div>

        {karya && <DindingKarya karya={karya} />}
      </section>
    </div>
  )
}

/** Ikon centang untuk dipakai halaman lain bila perlu. */
export const IkonVerifikasi = BadgeCheck
