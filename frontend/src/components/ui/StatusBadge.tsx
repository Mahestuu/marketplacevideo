import { Badge, type Tone } from './Badge'

export type JenisStatus = 'order' | 'penawaran' | 'verifikasi' | 'akun'

interface Entri {
  label: string
  tone: Tone
}

/** Peta label + tone per jenis status. Satu status, satu warna, di seluruh situs. */
const peta: Record<JenisStatus, Record<string, Entri>> = {
  order: {
    menunggu_pembayaran: { label: 'Menunggu pembayaran', tone: 'info' },
    menunggu_konfirmasi: { label: 'Menunggu konfirmasi', tone: 'info' },
    dikerjakan: { label: 'Dikerjakan', tone: 'hati' },
    menunggu_tinjauan: { label: 'Menunggu tinjauan', tone: 'uang' },
    revisi: { label: 'Revisi', tone: 'hati' },
    selesai: { label: 'Selesai', tone: 'sukses' },
    dibatalkan: { label: 'Dibatalkan', tone: 'netral' },
  },
  penawaran: {
    terkirim: { label: 'Menunggu jawaban', tone: 'info' },
    digantikan: { label: 'Digantikan', tone: 'uang' },
    diterima: { label: 'Diterima', tone: 'sukses' },
    ditolak: { label: 'Ditolak', tone: 'netral' },
    ditutup: { label: 'Ditutup', tone: 'netral' },
    kedaluwarsa: { label: 'Kedaluwarsa', tone: 'netral' },
  },
  verifikasi: {
    // Server mengirim `belum_diajukan`; `belum` adalah nilai cadangan sisi klien
    // saat profil belum dimuat. Keduanya harus punya label — tanpa ini badge
    // menampilkan `BELUM_DIAJUKAN` mentah ke editor.
    belum: { label: 'Belum diajukan', tone: 'netral' },
    belum_diajukan: { label: 'Belum diajukan', tone: 'netral' },
    menunggu: { label: 'Menunggu verifikasi', tone: 'info' },
    disetujui: { label: 'Terverifikasi', tone: 'sukses' },
    ditolak: { label: 'Ditolak', tone: 'netral' },
  },
  akun: {
    aktif: { label: 'Aktif', tone: 'sukses' },
    tertunda: { label: 'Tertunda', tone: 'info' },
    ditangguhkan: { label: 'Ditangguhkan', tone: 'bahaya' },
  },
}

interface Props {
  kind: JenisStatus
  value: string
  className?: string
}

export function StatusBadge({ kind, value, className }: Props) {
  const entri = peta[kind][value]

  // Status tak dikenal dirender apa adanya dengan tone netral — tidak pecah,
  // tidak menampilkan warna acak.
  if (!entri) {
    return (
      <Badge tone="netral" className={className}>
        {value}
      </Badge>
    )
  }

  return (
    <Badge tone={entri.tone} className={className}>
      {entri.label}
    </Badge>
  )
}
