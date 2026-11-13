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

export interface Order {
  id: string
  code: string
  customerId: string
  providerId: string
  serviceId: string | null
  offerId: string
  conversationId: string
  parentOrderId: string | null
  snapshot: OrderSnapshot
  price: number
  amountPaid: number
  status: OrderStatus
  deadlineAt: string | null
  revisionUsed: number
  revisionLimit: number
  createdAt: string
  completedAt: string | null
}

export interface OrderEvent {
  id: string
  orderId: string
  fromStatus: OrderStatus | null
  toStatus: OrderStatus
  actorId: string | null
  note: string
  createdAt: string
}

export interface Payment {
  id: string
  orderId: string
  method: 'transfer'
  amount: number
  proofUrl: string | null
  senderName: string
  senderBank: string
  confirmedAt: string | null
  confirmedBy: string | null
  createdAt: string
}

export interface Delivery {
  id: string
  orderId: string
  fileName: string
  note: string
  version: number
  createdAt: string
}

export interface Review {
  id: string
  orderId: string
  customerId: string
  providerId: string
  rating: number
  body: string
  providerReply: string | null
  createdAt: string
}
