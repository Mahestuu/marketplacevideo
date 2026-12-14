import { useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import type { BriefPayload } from '@/types/offer'

interface Props {
  onKirim: (brief: BriefPayload) => void
  sedangKirim?: boolean
  onBatal?: () => void
}

/**
 * Brief dikirim customer kapan pun, tidak perlu menunggu balasan. Platform
 * tujuan wajib diisi karena tanpa itu editor tidak tahu videonya akan dipakai
 * di mana — dan itu mengubah seluruh pendekatan potongannya.
 */
export function PemilihBrief({ onKirim, sedangKirim, onBatal }: Props) {
  const [platform, setPlatform] = useState('')
  const [durasiTarget, setDurasi] = useState('')
  const [gaya, setGaya] = useState('')
  const [tenggat, setTenggat] = useState('')
  const [referensi, setReferensi] = useState('')
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  function kirim() {
    if (platform.trim() === '') {
      setGalat('Platform tujuannya wajib diisi.')
      return
    }

    setGalat(null)
    onKirim({
      platform: platform.trim(),
      durasiTarget: durasiTarget.trim() || undefined,
      gaya: gaya.trim() || undefined,
      tenggat: tenggat.trim() || undefined,
      referensi: referensi.trim() || undefined,
      catatan: catatan.trim() || undefined,
    })
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-purple/25 bg-purple/[0.05] p-3">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.05em] text-purple-teks uppercase">
        <FileText size={11} aria-hidden />
        Brief pekerjaan
      </p>

      <Input
        label="Platform tujuan"
        placeholder="TikTok, Reels, Shorts"
        value={platform}
        onChange={(e) => setPlatform(e.target.value)}
        galat={galat ?? undefined}
      />

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Input
          label="Durasi target"
          placeholder="30-45 detik"
          value={durasiTarget}
          onChange={(e) => setDurasi(e.target.value)}
        />
        <Input
          label="Tenggat diinginkan"
          placeholder="20 November"
          value={tenggat}
          onChange={(e) => setTenggat(e.target.value)}
        />
      </div>

      <Input
        label="Gaya atau referensi"
        placeholder="Cepat, banyak cut, teks besar"
        value={gaya}
        onChange={(e) => setGaya(e.target.value)}
      />

      <Input
        label="Tautan referensi"
        placeholder="https://…"
        value={referensi}
        onChange={(e) => setReferensi(e.target.value)}
      />

      <Textarea
        label="Catatan"
        rows={2}
        placeholder="Catatan tambahan untuk editor."
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
      />

      <div className="flex gap-2">
        <Button ukuran="sm" onClick={kirim} disabled={sedangKirim}>
          Kirim brief
        </Button>
        {onBatal && (
          <Button varian="halus" ukuran="sm" onClick={onBatal}>
            Batal
          </Button>
        )}
      </div>
    </div>
  )
}
