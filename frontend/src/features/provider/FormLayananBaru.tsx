import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useSimpanLayanan, type MasukanLayanan } from '@/lib/useKelola'
import type { Category } from '@/types'

interface Props {
  kategori: Category[]
  onSelesai: () => void
  onBatal: () => void
}

/** Semua kategori tingkat dua, karena layanan menempel di daun, bukan di induk. */
function opsiKategori(kategori: Category[]) {
  const hasil: { value: string; label: string }[] = []
  for (const induk of kategori) {
    for (const anak of induk.children ?? []) {
      hasil.push({ value: String(anak.id), label: `${induk.name} · ${anak.name}` })
    }
  }
  return hasil
}

/**
 * Formulir layanan baru.
 *
 * Harga di sini hanya jangkar — angka final tetap disepakati lewat penawaran —
 * jadi formulir meminta harga mulai, bukan harga mati.
 */
export function FormLayananBaru({ kategori, onSelesai, onBatal }: Props) {
  const [judul, setJudul] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [harga, setHarga] = useState('')
  const [hari, setHari] = useState('3')
  const [revisi, setRevisi] = useState('2')
  const [format, setFormat] = useState<'short' | 'long' | 'keduanya'>('short')
  const [cakupan, setCakupan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const simpan = useSimpanLayanan()
  const opsi = opsiKategori(kategori)

  function kirim() {
    const angka = Number(harga.replace(/\D/g, ''))

    if (judul.trim().length < 4) return setGalat('Judul minimal 4 karakter.')
    if (!kategoriId) return setGalat('Pilih kategori lebih dulu.')
    if (deskripsi.trim().length < 20) return setGalat('Deskripsi minimal 20 karakter.')
    if (!Number.isFinite(angka) || angka < 1000) return setGalat('Harga mulai minimal Rp1.000.')

    setGalat(null)

    const nilai: MasukanLayanan = {
      title: judul.trim(),
      categoryId: Number(kategoriId),
      description: deskripsi.trim(),
      priceFrom: angka,
      deliveryDays: Number(hari) || 3,
      revisions: Number(revisi) || 0,
      format,
      includes: cakupan
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }

    simpan.mutate(nilai, {
      onSuccess: onSelesai,
      onError: (e) => setGalat(e instanceof Error ? e.message : 'Layanan gagal disimpan.'),
    })
  }

  if (opsi.length === 0) {
    return (
      <div className="rounded-2xl border border-amber/35 bg-amber/[0.07] p-3.5">
        <p className="text-[12.5px] text-teks-kedua">
          Belum ada kategori tingkat dua. Minta admin menambahkan subkategori dulu — layanan
          menempel di subkategori, bukan di kategori induk.
        </p>
        <Button varian="halus" ukuran="sm" className="mt-2.5" onClick={onBatal}>
          Tutup
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-utama/30 bg-utama/[0.05] p-3.5">
      <p className="text-[10px] font-semibold tracking-[0.06em] text-utama-teks uppercase">
        Layanan baru
      </p>

      <Input
        label="Judul layanan"
        value={judul}
        onChange={(e) => setJudul(e.target.value)}
        placeholder="Potong podcast jadi 5 klip vertikal"
        maxLength={120}
      />

      <Select
        label="Kategori"
        opsi={opsi}
        value={kategoriId}
        onChange={(e) => setKategoriId(e.target.value)}
        placeholder="Pilih subkategori"
      />

      <Textarea
        label="Deskripsi"
        value={deskripsi}
        onChange={(e) => setDeskripsi(e.target.value)}
        placeholder="Apa yang Anda kerjakan, apa yang tidak termasuk, dan apa yang diterima pembeli."
        rows={4}
        maxLength={2000}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          label="Harga mulai"
          value={harga}
          onChange={(e) => setHarga(e.target.value)}
          inputMode="numeric"
          placeholder="850000"
          petunjuk="Jangkar, bukan harga mati"
        />
        <Input
          label="Pengerjaan (hari)"
          value={hari}
          onChange={(e) => setHari(e.target.value)}
          inputMode="numeric"
        />
        <Input
          label="Revisi"
          value={revisi}
          onChange={(e) => setRevisi(e.target.value)}
          inputMode="numeric"
        />
      </div>

      <Select
        label="Format video"
        opsi={[
          { value: 'short', label: 'Short video (9:16)' },
          { value: 'long', label: 'Long video (16:9)' },
          { value: 'keduanya', label: 'Keduanya' },
        ]}
        value={format}
        onChange={(e) => setFormat(e.target.value as 'short' | 'long' | 'keduanya')}
      />

      <Textarea
        label="Yang termasuk"
        value={cakupan}
        onChange={(e) => setCakupan(e.target.value)}
        placeholder={'5 klip 9:16\nSubtitle Indonesia\nTanpa watermark'}
        rows={3}
        petunjuk="Satu baris satu butir"
      />

      {galat && (
        <p role="alert" className="text-[12px] font-medium text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}

      <div className="flex gap-2">
        <Button onClick={kirim} disabled={simpan.isPending} ukuran="sm">
          {simpan.isPending ? 'Menyimpan…' : 'Simpan layanan'}
        </Button>
        <Button varian="halus" ukuran="sm" onClick={onBatal} disabled={simpan.isPending}>
          Batal
        </Button>
      </div>
    </div>
  )
}
