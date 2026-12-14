import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Plus, Trash2, ExternalLink } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useSesi } from '@/lib/sesi'
import { useKategori } from '@/lib/data'
import { api, ApiError } from '@/lib/api'
import { FormKarya, type NilaiKarya } from '@/features/provider/FormKarya'
import { UnggahFoto } from '@/features/provider/UnggahFoto'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Karya } from '@/types/katalog'

/**
 * /penyedia/portofolio — kelola karya sendiri.
 *
 * Halaman ini yang membuat editor bisa mengisi katalognya sendiri. Tanpa ini,
 * hanya seeder yang bisa memasang karya, dan situs tidak bisa dipakai orang
 * sungguhan.
 */
export function ProviderPortfolioPage() {
  const { pengguna } = useSesi()
  const qc = useQueryClient()
  const [formTerbuka, setFormTerbuka] = useState(false)
  const [galat, setGalat] = useState<string | null>(null)

  const { data: karya, isLoading } = useQuery({
    queryKey: ['karya-saya'],
    queryFn: () => api<{ data: Karya[] }>('/api/v1/provider/portfolio').then((r) => r.data),
  })

  // Karya tanpa kategori tidak muncul di katalog mana pun — jadi kategori
  // wajib dipilih, dan pilihannya hanya subkategori (anak), bukan induk.
  const { data: kategori } = useKategori()
  const opsiKategori = (kategori ?? []).flatMap((induk) =>
    (induk.children ?? []).map((anak) => ({
      value: String(anak.id),
      label: `${induk.name} · ${anak.name}`,
    })),
  )

  const tambah = useMutation({
    mutationFn: (nilai: NilaiKarya) =>
      api('/api/v1/provider/portfolio', {
        method: 'POST',
        body: {
          title: nilai.title,
          videoUrl: nilai.videoUrl,
          format: nilai.format,
          categoryId: Number(nilai.categoryId),
          durationSeconds: nilai.durationSeconds ? Number(nilai.durationSeconds) : null,
          description: nilai.description || null,
        },
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['karya-saya'] })
      void qc.invalidateQueries({ queryKey: ['karya-editor'] })
      setFormTerbuka(false)
      setGalat(null)
    },
    onError: (e) => {
      setGalat(e instanceof ApiError ? e.message : 'Karya gagal disimpan.')
    },
  })

  const hapus = useMutation({
    mutationFn: (id: number) => api(`/api/v1/provider/portfolio/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['karya-saya'] })
      void qc.invalidateQueries({ queryKey: ['karya-editor'] })
    },
  })

  const unggahSampul = useMutation({
    mutationFn: ({ id, berkas }: { id: number; berkas: File }) => {
      const fd = new FormData()
      fd.append('foto', berkas)
      return api(`/api/v1/provider/portfolio/${id}/cover`, { method: 'POST', body: fd })
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['karya-saya'] })
      void qc.invalidateQueries({ queryKey: ['karya-editor'] })
    },
  })

  const daftar = karya ?? []

  return (
    <ShellSesi judul="Portofolio" hanya={['user', 'admin', 'super_admin']} perluProfilJasa>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[12.5px] leading-relaxed text-teks-kedua">
            Pelanggan memesan karena melihat karya. Pasang tautan hasil terbaik Anda,
            tidak perlu semuanya, cukup yang paling mewakili.
          </p>
          <Button ukuran="sm" onClick={() => setFormTerbuka((v) => !v)}>
            <Plus size={13} aria-hidden />
            Tambah karya
          </Button>
        </div>

        {formTerbuka && (
          <Card className="p-4">
            <FormKarya
              opsiKategori={opsiKategori}
              onKirim={(n) => tambah.mutate(n)}
              galatServer={galat ?? undefined}
              sedangKirim={tambah.isPending}
            />
          </Card>
        )}

        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        )}

        {!isLoading && daftar.length === 0 && (
          <EmptyState
            judul="Belum ada karya"
            keterangan="Editor baru muncul di katalog kalau sudah punya setidaknya satu karya atau layanan."
            aksi={
              <Button ukuran="sm" onClick={() => setFormTerbuka(true)}>
                Tambah karya
              </Button>
            }
          />
        )}

        {daftar.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {daftar.map((k) => (
              <Card key={k.id} className="overflow-hidden p-0">
                <div className="aspect-video w-full bg-teks/8">
                  {k.coverUrl ? (
                    <img src={k.coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[12px] text-teks-samar">
                      Tanpa sampul
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 p-3">
                  <p className="text-[14px] font-semibold text-teks">{k.title}</p>
                  <p className="mono text-[11px] text-teks-samar uppercase">
                    {k.format === 'short' ? 'Short' : 'Long'}
                    {k.durationSeconds ? ` · ${k.durationSeconds} detik` : ''}
                  </p>

                  <UnggahFoto
                    label="Sampul"
                    urlSekarang={k.coverUrl}
                    sedangKirim={unggahSampul.isPending}
                    onUnggah={(berkas) => unggahSampul.mutate({ id: k.id, berkas })}
                  />

                  <div className="flex items-center gap-2">
                    {k.videoUrl && (
                      <a
                        href={k.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-kaca-garis px-3 text-[13px] text-teks-kedua hover:text-teks"
                      >
                        <ExternalLink size={12} aria-hidden />
                        Buka
                      </a>
                    )}
                    <Button
                      varian="bahaya"
                      ukuran="sm"
                      disabled={hapus.isPending}
                      onClick={() => {
                        if (confirm(`Hapus karya "${k.title}"?`)) hapus.mutate(k.id)
                      }}
                    >
                      <Trash2 size={12} aria-hidden />
                      Hapus
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {pengguna?.providerProfile?.username && (
          <p className="text-[12.5px] text-teks-kedua">
            Profil publik Anda:{' '}
            <Link
              to={`/penyedia/${pengguna.providerProfile.username}`}
              className="font-semibold text-utama-teks underline"
            >
              /penyedia/{pengguna.providerProfile.username}
            </Link>
          </p>
        )}
      </div>
    </ShellSesi>
  )
}
