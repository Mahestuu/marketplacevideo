import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'

const skema = z.object({
  title: z.string().min(1, 'Judul wajib diisi.').max(120, 'Judul maksimal 120 karakter.'),
  videoUrl: z
    .string()
    .min(1, 'Tautan video wajib diisi.')
    .url('Tautan videonya harus alamat yang valid.'),
  format: z.enum(['short', 'long']),
  categoryId: z.string().min(1, 'Kategori wajib dipilih.'),
  durationSeconds: z
    .string()
    .optional()
    .refine(
      (v) => !v || (Number(v) > 0 && Number(v) <= 36000),
      'Durasi antara 1 dan 36000 detik.',
    ),
  description: z.string().max(300, 'Deskripsi maksimal 300 karakter.').optional(),
})

export type NilaiKarya = z.infer<typeof skema>

const OPSI_FORMAT = [
  { value: 'short', label: 'Short video' },
  { value: 'long', label: 'Long video' },
]

interface Props {
  onKirim: (nilai: NilaiKarya) => void
  /** Kategori subkategori (anak) — karya tanpa kategori tidak muncul di katalog. */
  opsiKategori: Array<{ value: string; label: string }>
  galatServer?: string
  sedangKirim?: boolean
  nilaiAwal?: Partial<NilaiKarya>
}

/**
 * Form satu karya portofolio.
 *
 * Tautan wajib URL sah — bukan karena backend menolak yang lain, tapi karena
 * tautan rusak adalah hal pertama yang dilihat customer dan satu-satunya yang
 * membuat portofolio tidak berguna.
 */
export function FormKarya({ onKirim, opsiKategori, galatServer, sedangKirim, nilaiAwal }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NilaiKarya>({
    resolver: zodResolver(skema),
    defaultValues: { format: 'short', ...nilaiAwal },
  })

  return (
    <form onSubmit={handleSubmit(onKirim)} className="flex flex-col gap-3" noValidate>
      {galatServer && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 px-3 py-2 text-[13px] text-red-700 dark:text-red-400"
        >
          {galatServer}
        </p>
      )}

      <Input
        label="Judul"
        placeholder="Potong podcast jadi 5 klip"
        galat={errors.title?.message}
        {...register('title')}
      />

      <Input
        label="Tautan video"
        placeholder="https://youtu.be/…"
        inputMode="url"
        galat={errors.videoUrl?.message}
        {...register('videoUrl')}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Format"
          opsi={OPSI_FORMAT}
          galat={errors.format?.message}
          {...register('format')}
        />

        <Select
          label="Kategori"
          opsi={opsiKategori}
          placeholder="Pilih kategori"
          galat={errors.categoryId?.message}
          {...register('categoryId')}
        />
      </div>

      <Input
        label="Durasi (detik)"
        placeholder="30"
        inputMode="numeric"
        galat={errors.durationSeconds?.message}
        {...register('durationSeconds')}
      />

      <Textarea
        label="Deskripsi"
        rows={3}
        petunjuk="Boleh dikosongkan, maksimal 300 karakter."
        galat={errors.description?.message}
        {...register('description')}
      />

      <Button type="submit" disabled={sedangKirim} className="mt-1 self-start">
        {sedangKirim ? 'Menyimpan…' : 'Simpan karya'}
      </Button>
    </form>
  )
}
