export type CategoryLevel = 'induk' | 'anak'

/** Kategori dari /categories — sudah berbentuk pohon dua tingkat. */
export interface Category {
  id: number
  parentId: number | null
  name: string
  slug: string
  icon: string | null
  sort: number
  servicesCount?: number
  children?: Category[]
}

export type ServiceStatus = 'draft' | 'aktif' | 'disembunyikan'

/** Kartu penyedia di dalam layanan. Tidak memuat rekening atau email. */
export interface ProviderCard {
  id: number
  username?: string | null
  displayName: string
  bio: string
  skills: string[]
  city: string
  avatarUrl: string | null
  ratingAvg: number
  reviewCount: number
  ordersDone: number
  disputesLost: number
  verificationStatus: string
  verifiedAt: string | null
}

export interface PortfolioItem {
  id: number
  title: string
  videoUrl: string
  thumbnailUrl: string | null
  description: string
  sort: number
}

export interface Service {
  id: number
  slug: string
  title: string
  description: string
  format?: 'short' | 'long' | 'keduanya'
  priceFrom: number
  currency: 'IDR'
  deliveryDays: number
  revisions: number
  includes: string[]
  status: ServiceStatus
  views: number
  category?: Category
  provider?: ProviderCard | null
  portfolio?: PortfolioItem[]
  createdAt: string
}
