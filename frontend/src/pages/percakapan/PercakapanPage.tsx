import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ArrowLeft, FilePlus2, Send } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useSesi } from '@/lib/sesi'
import {
  useKirimPesan,
  useKirimPenawaran,
  usePercakapanSatu,
  useTandaiDibaca,
  useTerimaPenawaran,
  useTolakPenawaran,
} from '@/lib/usePercakapan'
import { GelembungPesan } from '@/features/percakapan/GelembungPesan'
import { KartuPenawaran } from '@/features/percakapan/KartuPenawaran'
import { KartuBrief } from '@/features/percakapan/KartuBrief'
import { KotakTulis } from '@/features/percakapan/KotakTulis'
import { BannerBukti } from '@/features/percakapan/BannerBukti'
import { FormPenawaran } from '@/features/percakapan/FormPenawaran'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatRelatif } from '@/lib/format'
import { useState } from 'react'

/**
 * Satu halaman dipakai dua sisi. Yang membedakan hanya `sisi`, dan itu
 * menentukan tombol mana yang muncul — bukan dua halaman terpisah yang
 * gampang berbeda perilaku.
 */
export function PercakapanPage() {
  const { code } = useParams<{ code: string }>()
  const { state } = useLocation() as { state: { draft?: string | null } | null }
  const { pengguna } = useSesi()
  const { data: percakapan, isLoading, isError } = usePercakapanSatu(code)
  const kirim = useKirimPesan(code ?? '')
  const tandai = useTandaiDibaca(code ?? '')
  const terima = useTerimaPenawaran(code ?? '')
  const tolak = useTolakPenawaran(code ?? '')
  const kirimPenawaran = useKirimPenawaran(code ?? '')

  const [formPenawaran, setFormPenawaran] = useState(false)
  const [galat, setGalat] = useState<string | null>(null)
  const ujung = useRef<HTMLDivElement>(null)

  const linimasa = percakapan?.linimasa ?? []

  // Gulir ke pesan terakhir setiap kali jumlah baris bertambah — termasuk saat
  // pesan sendiri baru dikirim optimistis.
  useEffect(() => {
    ujung.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [linimasa.length])

  useEffect(() => {
    if (code) tandai.mutate()
    // Hanya saat thread dibuka; menandai berulang setiap render akan menembak
    // server terus-menerus tanpa ada yang baru dibaca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  if (isLoading) {
    return (
      <ShellSesi judul="Percakapan">
        <Skeleton className="h-[60vh] w-full rounded-2xl" />
      </ShellSesi>
    )
  }

  if (isError || !percakapan) {
    return (
      <ShellSesi judul="Percakapan">
        <EmptyState
          judul="Percakapan tidak ditemukan"
          keterangan="Alamat ini mungkin salah, atau Anda tidak terlibat dalam percakapan ini."
          aksi={
            <Link to="/pesan" className="text-sm font-semibold text-utama-teks underline">
              Kembali ke daftar pesan
            </Link>
          }
        />
      </ShellSesi>
    )
  }

  const sayaCustomer = percakapan.customer?.id === pengguna?.id
  const lawan = sayaCustomer ? percakapan.provider : percakapan.customer
  const sayaPenyedia = !sayaCustomer

  // Editor belum terverifikasi tetap boleh mengobrol, tapi tidak boleh
  // berkomitmen harga. Alasannya ditulis, bukan disembunyikan.
  const statusVerifikasi = percakapan.provider?.providerProfile?.verificationStatus
  const terverifikasi = statusVerifikasi === 'disetujui'

  const penawaranAktif = linimasa.some(
    (i) => i.jenis === 'penawaran' && i.data.status === 'terkirim',
  )

  return (
    <ShellSesi judul="Percakapan">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Link
            to="/pesan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-kaca-garis text-teks-kedua hover:text-teks"
            aria-label="Kembali"
          >
            <ArrowLeft size={15} aria-hidden />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-teks">
              {lawan?.name ?? 'Percakapan'}
            </p>
            <p className="mono text-[10.5px] text-teks-samar">
              {percakapan.code}
              {percakapan.lastMessageAt ? ` · ${formatRelatif(percakapan.lastMessageAt)}` : ''}
            </p>
          </div>
        </div>

        <BannerBukti />

        <Card className="flex min-h-[50vh] flex-col gap-2.5 overflow-y-auto p-3">
          {linimasa.length === 0 && (
            <p className="py-10 text-center text-[12.5px] text-teks-samar">
              Belum ada pesan. Mulai dengan menanyakan ketersediaan atau mengirim brief.
            </p>
          )}

          {linimasa.map((item) => {
            if (item.jenis === 'pesan') {
              if (item.data.type === 'brief' && item.data.payload) {
                return <KartuBrief key={`p-${item.id}`} isi={item.data.payload} />
              }

              return (
                <GelembungPesan
                  key={`p-${item.id}`}
                  pesan={item.data}
                  sendiri={item.data.senderId === pengguna?.id}
                  namaPengirim={
                    item.data.senderId === percakapan.customer?.id
                      ? (percakapan.customer?.name ?? 'Pelanggan')
                      : (percakapan.provider?.name ?? 'Editor')
                  }
                />
              )
            }

            return (
              <KartuPenawaran
                key={`o-${item.id}`}
                penawaran={item.data}
                bisaTerima={sayaCustomer && item.data.status === 'terkirim'}
                alasanTidakBisa={
                  sayaPenyedia
                    ? 'Hanya pelanggan yang bisa menerima penawaran.'
                    : item.data.status !== 'terkirim'
                      ? 'Penawaran ini sudah tidak berlaku.'
                      : undefined
                }
                sedangKirim={terima.isPending || tolak.isPending}
                onTerima={() => {
                  setGalat(null)
                  terima.mutate(item.data.code, {
                    onError: (e) => setGalat(e instanceof Error ? e.message : 'Gagal menerima.'),
                  })
                }}
                onTolak={() => {
                  setGalat(null)
                  tolak.mutate(
                    { kodePenawaran: item.data.code },
                    {
                      onError: (e) => setGalat(e instanceof Error ? e.message : 'Gagal menolak.'),
                    },
                  )
                }}
              />
            )
          })}

          <div ref={ujung} />
        </Card>

        {galat && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-[12px] text-red-700 dark:text-red-400">
            {galat}
          </p>
        )}

        {sayaPenyedia && (
          <div className="flex flex-col gap-2">
            {formPenawaran ? (
              <FormPenawaran
                sedangKirim={kirimPenawaran.isPending}
                onBatal={() => setFormPenawaran(false)}
                onKirim={(nilai) =>
                  kirimPenawaran.mutate(nilai, {
                    onSuccess: () => setFormPenawaran(false),
                    onError: (e) =>
                      setGalat(e instanceof Error ? e.message : 'Penawaran gagal dikirim.'),
                  })
                }
              />
            ) : (
              <button
                type="button"
                disabled={!terverifikasi}
                onClick={() => setFormPenawaran(true)}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 self-start rounded-xl border border-purple/30 bg-purple/10 px-4 text-[13px] font-semibold text-purple-teks disabled:cursor-not-allowed disabled:opacity-55"
              >
                <FilePlus2 size={14} aria-hidden />
                Kirim penawaran
              </button>
            )}

            {!terverifikasi && (
              <p className="text-[11px] leading-relaxed text-teks-samar">
                Penawaran terbuka setelah akun terverifikasi admin. Percakapan tetap bisa
                berjalan — Anda masih bisa menjelaskan kemampuan dan mengirim contoh karya.
              </p>
            )}
          </div>
        )}

        <div className="sticky bottom-0 bg-latar-ke/80 pt-1 pb-2 backdrop-blur-sm">
          <KotakTulis
            nilaiAwal={state?.draft ?? undefined}
            onKirim={(isi) => {
              setGalat(null)
              kirim.mutate(isi, {
                onError: (e) => setGalat(e instanceof Error ? e.message : 'Pesan gagal dikirim.'),
              })
            }}
            sedangKirim={kirim.isPending}
          />
        </div>

        {penawaranAktif && sayaCustomer && (
          <p className="flex items-center gap-1.5 text-[11px] text-teks-samar">
            <Send size={10} aria-hidden />
            Penawaran di atas menunggu jawaban Anda.
          </p>
        )}
      </div>
    </ShellSesi>
  )
}
