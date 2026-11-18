import type { Dispute } from './dispute'
import type { User } from './user'

export type OrderStatus =
  | 'menunggu_pembayaran'
  | 'menunggu_konfirmasi'
  | 'dikerjakan'
  | 'menunggu_tinjauan'
  | 'revisi'
  | 'selesai'
  | 'dibatalkan'

/** Salinan isi penawaran saat diterima. Tidak pernah berubah setelah order terbentuk. */
export interface OrderSnapshot {
  title: string
  price: number
  deliveryDays: number
  revisions: number
  includes: string[]
  note: string
}

export interface OrderEvent {
  id: number
  fromStatus: OrderStatus | null
  toStatus: OrderStatus
  note: string
  actorName?: string | null
  createdAt: string
}

export interface Delivery {
  id: number
  note: string
  files: string[]
  revisionNumber: number
  createdAt: string
}

export interface Review {
  id: number
  rating: number
  body: string
  createdAt: string
}

export interface Order {
  id: number
  code: string
  status: OrderStatus
  /** Sisi mana yang dilihat pengguna yang sedang masuk. */
  sisi: 'pelanggan' | 'penyedia'
  title: string | null
  price: number
  amountPaid: number
  currency: 'IDR'
  deadlineAt: string | null
  sisaHari: number | null
  terlambat: boolean
  revisionLimit: number
  revisionUsed: number
  /** Order yang sedang disengketakan tidak bergerak sampai admin memutuskan. */
  dibekukan: boolean
  completedAt: string | null
  createdAt: string
  snapshot: OrderSnapshot
  customer?: User
  provider?: User
  conversationCode?: string | null
  events?: OrderEvent[]
  deliveries?: Delivery[]
  review?: Review | null
  dispute?: Dispute | null
}

export interface Payment {
  id: number
  method: 'transfer'
  amount: number
  senderName: string
  senderBank: string
  confirmedAt: string | null
  confirmedBy: number | null
}
