export type CategoryLevel = 'induk' | 'anak'

export interface Category {
  id: string
  parentId: string | null
  level: CategoryLevel
  name: string
  slug: string
  icon: string
  sort: number
  isActive: boolean
}

export type ServiceStatus = 'draft' | 'aktif' | 'disembunyikan'

export interface Service {
  id: string
  providerId: string
  categoryId: string
  title: string
  slug: string
  description: string
  priceFrom: number
  currency: 'IDR'
  deliveryDays: number
  revisions: number
  includes: string[]
  status: ServiceStatus
  views: number
  coverUrl: string | null
  ratingAvg: number | null
  reviewCount: number
  createdAt: string
}

export interface PortfolioItem {
  id: string
  providerId: string
  title: string
  videoUrl: string
  coverUrl: string | null
  categoryId: string
  description: string
  sort: number
}
