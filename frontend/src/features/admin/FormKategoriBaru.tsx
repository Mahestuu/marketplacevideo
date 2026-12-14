import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useSimpanKategori } from '@/lib/useKelola'
import type { Category } from '@/types'

interface Props {
  induk: Category[]
  onSelesai: () => void
  onBatal: () => void
}

/**
 * Kategori baru: induk (tanpa parent) atau anak (dengan parent).
 *
 * Dua tingkat saja. Beranda hanya memakai tingkat induk, jadi menambah tingkat
 * ketiga tidak akan tampil di mana pun.
 */
export function FormKategoriBaru({ induk, onSelesai, onBatal }: Props) {
  const [nama, setNama] = useState('')
  const [indukId, setIndukId] = useState('')
  const [ikon, setIkon] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const simpan = useSimpanKategori()

  const opsiInduk = [
    { value: '', label: 'Kategori induk (tanpa induk)' },
    ...induk.map((k) => ({ value: String(k.id), label: `Subkategori dari ${k.name}` })),
  ]

  function kirim() {
    if (nama.trim().length < 3) return setGalat('Nama kategori minimal 3 karakter.')

    setGalat(null)

    simpan.mutate(
      {
        name: nama.trim(),
        parentId: indukId ? Number(indukId) : null,
        icon: ikon.trim() || null,
        sort: induk.length + 1,
        isActive: true,
      },
      {
        onSuccess: onSelesai,
        onError: (e) => setGalat(e instanceof Error ? e.message : 'Kategori gagal disimpan.'),
      },
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-utama/30 bg-utama/[0.05] p-3.5">
      <p className="text-[10px] font-semibold tracking-[0.06em] text-utama-teks uppercase">
        Kategori baru
      </p>

      <Input
        label="Nama kategori"
        value={nama}
        onChange={(e) => setNama(e.target.value)}
        placeholder="Animasi 3D"
        maxLength={60}
      />

      <Select
        label="Tingkat"
        opsi={opsiInduk}
        value={indukId}
        onChange={(e) => setIndukId(e.target.value)}
      />

      <Input
        label="Nama ikon (opsional)"
        value={ikon}
        onChange={(e) => setIkon(e.target.value)}
        placeholder="Sparkles"
        petunjuk="Nama ikon lucide, dipakai di beranda"
        maxLength={40}
      />

      {galat && (
        <p role="alert" className="text-[12px] font-medium text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}

      <div className="flex gap-2">
        <Button onClick={kirim} disabled={simpan.isPending} ukuran="sm">
          {simpan.isPending ? 'Menyimpan…' : 'Simpan kategori'}
        </Button>
        <Button varian="halus" ukuran="sm" onClick={onBatal} disabled={simpan.isPending}>
          Batal
        </Button>
      </div>
    </div>
  )
}
