import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useSesi } from '@/lib/sesi'
import { api, ApiError } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { UnggahFoto } from '@/features/provider/UnggahFoto'

const skema = z.object({
  displayName: z.string().min(1, 'Nama tampilan wajib diisi.').max(80, 'Maksimal 80 karakter.'),
  bio: z.string().max(600, 'Bio maksimal 600 karakter.').optional(),
  city: z.string().max(60, 'Nama kota maksimal 60 karakter.').optional(),
  skills: z.string().optional(),
})

type Nilai = z.infer<typeof skema>

/**
 * /penyedia/buka — mengubah user biasa menjadi editor.
 *
 * Profil editor tidak dibuat saat mendaftar: sebagian besar pengguna situs ini
 * adalah customer, dan profil kosong yang tidak pernah memasang apa pun hanya
 * mengotori katalog. Halaman ini yang memisahkan keduanya.
 */
export function BukaJasaPage() {
  const { pengguna } = useSesi()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [galat, setGalat] = useState<string | null>(null)
  const [sampul, setSampul] = useState<File | null>(null)

  const sudahPunya = Boolean(pengguna?.providerProfile)
  const pembuatJasa = pengguna?.accountType === 'provider'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Nilai>({ resolver: zodResolver(skema) })

  const buat = useMutation({
    mutationFn: (nilai: Nilai) =>
      api('/api/v1/provider/profile', {
        method: 'POST',
        body: {
          displayName: nilai.displayName,
          bio: nilai.bio || null,
          city: nilai.city || null,
          skills: nilai.skills
            ? nilai.skills.split(',').map((s) => s.trim()).filter(Boolean)
            : [],
        },
      }),
    onSuccess: async () => {
      if (sampul) {
        const fd = new FormData()
        fd.append('foto', sampul)
        try {
          await api('/api/v1/provider/cover', { method: 'POST', body: fd })
        } catch {
          // Sampul gagal bukan alasan menggagalkan pembuatan profil.
        }
      }
      await qc.invalidateQueries({ queryKey: ['sesi'] })
      navigate('/penyedia/portofolio')
    },
    onError: (e) => {
      setGalat(e instanceof ApiError ? e.message : 'Profil editor gagal dibuat.')
    },
  })

  return (
    <ShellSesi judul="Buka jasa" hanya={['user', 'admin', 'super_admin']}>
      {sudahPunya ? (
        <Card className="p-5">
          <p className="text-[15px] font-semibold text-teks">Anda sudah membuka jasa.</p>
          <p className="mt-1 text-sm text-teks-kedua">
            Profil editor hanya bisa dibuat sekali. Kelola karya dan layanan dari menu penyedia.
          </p>
        </Card>
      ) : !pembuatJasa ? (
        // Akun pelanggan tidak bisa menjadi editor belakangan. Server juga
        // menolak dengan 403, jadi halaman ini tidak menawarkan formulir yang
        // pasti gagal saat dikirim.
        <Card className="max-w-xl p-5">
          <p className="text-[15px] font-semibold text-teks">
            Akun ini terdaftar sebagai pelanggan.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-teks-kedua">
            Jasa hanya bisa dibuka dari akun yang mendaftar lewat tab{' '}
            <span className="font-semibold text-teks">Saya pembuat jasa</span>. Daftar akun baru
            dengan email lain untuk mulai menawarkan jasa — akun ini tetap bisa dipakai memesan.
          </p>
          <a
            href="/daftar?peran=penyedia"
            className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-utama px-4 text-sm font-semibold text-white dark:bg-cyan dark:text-slate-950"
          >
            Daftar sebagai pembuat jasa
          </a>
        </Card>
      ) : (
        <div className="max-w-xl">
          <p className="mb-4 text-[13px] leading-relaxed text-teks-kedua">
            Setelah profil dibuat, Anda bisa memasang karya dan layanan. Verifikasi dilakukan
            terpisah — karya dan layanan tetap tampil sebelum diverifikasi.
          </p>

          <Card className="p-4">
            <form
              onSubmit={handleSubmit((n) => buat.mutate(n))}
              className="flex flex-col gap-3"
              noValidate
            >
              {galat && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-500/10 px-3 py-2 text-[13px] text-red-700 dark:text-red-400"
                >
                  {galat}
                </p>
              )}

              <Input
                label="Nama tampilan"
                placeholder="Budi Edit"
                galat={errors.displayName?.message}
                {...register('displayName')}
              />

              <Input
                label="Kota"
                placeholder="Surabaya"
                galat={errors.city?.message}
                {...register('city')}
              />

              <Input
                label="Keahlian"
                placeholder="Premiere Pro, CapCut, After Effects"
                petunjuk="Pisahkan dengan koma."
                galat={errors.skills?.message}
                {...register('skills')}
              />

              <Textarea
                label="Bio"
                rows={4}
                petunjuk="Apa yang Anda kerjakan, untuk siapa, dan apa yang membuat Anda berbeda."
                galat={errors.bio?.message}
                {...register('bio')}
              />

              <UnggahFoto label="Foto sampul" onUnggah={setSampul} />

              <Button type="submit" disabled={buat.isPending} className="mt-1 self-start">
                {buat.isPending ? 'Membuat…' : 'Buka jasa'}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </ShellSesi>
  )
}
