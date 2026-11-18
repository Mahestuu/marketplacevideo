import {
  Mail,
  Megaphone,
  Scissors,
  Smartphone,
  Sparkles,
  Folder,
  type LucideIcon,
} from 'lucide-react'

/**
 * Nama ikon datang dari kolom `categories.icon` sebagai string. Kalau nama
 * tidak dikenal, pakai folder — lebih baik daripada ikon kosong yang membuat
 * kartu terlihat rusak.
 */
const PETA: Record<string, LucideIcon> = {
  Megaphone,
  Sparkles,
  Smartphone,
  Scissors,
  Mail,
}

export function ikonKategori(nama: string | null): LucideIcon {
  if (!nama) return Folder
  return PETA[nama] ?? Folder
}
