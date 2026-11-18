/**
 * Tipe katalog Gelombang 3: kartu editor, dinding karya, urutan.
 *
 * Bentuknya mengikuti EditorKartuResource dan KaryaResource di backend.
 * Kalau salah satu berubah, keduanya harus berubah bersamaan.
 */

export type FormatVideo = 'short' | 'long' | 'keduanya'
export type FormatKarya = 'short' | 'long'
export type UrutKatalog = 'terbukti' | 'rating' | 'terbaru' | 'termurah'

export interface EditorKartu {
  id: number
  username: string
  displayName: string
  city: string | null
  skills: string[]
  coverUrl: string | null
  avatarUrl: string | null
  ratingAvg: number
  reviewCount: number
  ordersDone: number
  disputesLost: number
  terverifikasi: boolean
  /** Belum punya ulasan sama sekali — tampilkan lencana "Baru", bukan ★ 0.0 */
  baru: boolean
  hargaMulai: number | null
}

export interface Karya {
  id: number
  title: string
  videoUrl: string | null
  coverUrl: string | null
  format: FormatKarya
  durationSeconds: number | null
  description: string | null
  sort: number
  kategori?: string | null
}

export interface ProfilEditor {
  username: string
  userId: number
  displayName: string
  bio: string | null
  city: string | null
  skills: string[]
  coverUrl: string | null
  avatarUrl: string | null
  ratingAvg: number
  reviewCount: number
  ordersDone: number
  disputesLost: number
  terverifikasi: boolean
  verificationStatus: string
  verifiedAt: string | null
  jumlahKarya?: number
  hargaMulai?: number | null
}

/** Satu kategori induk beserta anak-anaknya, dari /categories/{slug}. */
export interface KategoriInduk {
  id: number
  parentId: number | null
  name: string
  slug: string
  icon: string | null
  sort: number
  servicesCount?: number
  children?: Array<{
    id: number
    parentId: number
    name: string
    slug: string
    icon: string | null
    sort: number
    servicesCount?: number
  }>
}
