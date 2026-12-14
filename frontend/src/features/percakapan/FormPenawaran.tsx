import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

interface Props {
  onKirim: (nilai: {
    price: number
    deliveryDays: number
    revisions: number
    revisionDays: number
    includes: string[]
    note: string | null
  }) => void
  sedangKirim?: boolean
  onBatal: () => void
}

/**
 * Editor mengisi penawaran di dalam percakapan, bukan di halaman lain. Formulir
 * yang memindahkan orang ke layar berbeda memutus alur menjawab, dan jawaban
 * yang tertunda satu layar lebih mudah ditinggalkan.
 */
export function FormPenawaran({ onKirim, sedangKirim, onBatal }: Props) {
  const [harga, setHarga] = useState('')
  const [hari, setHari] = useState('3')
  const [revisi, setRevisi] = useState('1')
  const [hariRevisi, setHariRevisi] = useState('1')
  const [cakupan, setCakupan] = useState('')
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  function kirim() {
    const angka = Number(harga.replace(/\D/g, ''))

    if (!Number.isFinite(angka) || angka < 10000) {
      setGalat('Harga paling rendah Rp10.000.')
      return
    }

    setGalat(null)
    onKirim({
      price: angka,
      deliveryDays: Number(hari) || 3,
      revisions: Number(revisi) || 0,
      revisionDays: Number(hariRevisi) || 1,
      includes: cakupan
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      note: catatan.trim() || null,
    })
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-purple/30 bg-purple/[0.06] p-3">
      <p className="text-[10px] font-semibold tracking-[0.06em] text-purple-teks uppercase">
        Penawaran baru
      </p>

      <Input
        label="Harga"
        placeholder="850000"
        inputMode="numeric"
        value={harga}
        onChange={(e) => setHarga(e.target.value)}
        galat={galat ?? undefined}
        petunjuk="Kalau diterima, angka ini yang berlaku."
      />

      <div className="grid gap-2.5 sm:grid-cols-3">
        <Input
          label="Hari kerja"
          inputMode="numeric"
          value={hari}
          onChange={(e) => setHari(e.target.value)}
        />
        <Input
          label="Kali revisi"
          inputMode="numeric"
          value={revisi}
          onChange={(e) => setRevisi(e.target.value)}
        />
        <Input
          label="Hari per revisi"
          inputMode="numeric"
          value={hariRevisi}
          onChange={(e) => setHariRevisi(e.target.value)}
        />
      </div>

      <Textarea
        label="Cakupan pekerjaan"
        rows={3}
        placeholder={'5 klip 9:16\nSubtitle Indonesia\nTanpa watermark'}
        petunjuk="Satu baris satu butir."
        value={cakupan}
        onChange={(e) => setCakupan(e.target.value)}
      />

      <Textarea
        label="Catatan"
        rows={2}
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
      />

      <div className="flex gap-2">
        <Button ukuran="sm" onClick={kirim} disabled={sedangKirim}>
          {sedangKirim ? 'Mengirim…' : 'Kirim penawaran'}
        </Button>
        <Button varian="halus" ukuran="sm" onClick={onBatal}>
          Batal
        </Button>
      </div>

      <p className="text-[10.5px] leading-relaxed text-teks-kedua">
        Penawaran berlaku 7 hari. Kirim penawaran baru dan yang lama otomatis diganti.
      </p>
    </div>
  )
}
