export type OfferStatus =
  | 'terkirim'
  | 'digantikan'
  | 'diterima'
  | 'ditolak'
  | 'ditutup'
  | 'kedaluwarsa'

export type MessageType = 'teks' | 'brief' | 'sistem'

/** Isi brief yang dikirim customer sebelum ada penawaran. */
export interface BriefPayload {
  platform: string
  durasiTarget: string
  gaya: string
  tenggatDiinginkan: string
  catatan: string
  lampiranNama: string | null
}

export interface Offer {
  id: string
  code: string
  conversationId: string
  serviceId: string | null
  createdBy: string
  brief: BriefPayload | null
  price: number
  deliveryDays: number
  revisions: number
  revisionDays: number
  includes: string[]
  note: string
  status: OfferStatus
  expiresAt: string
  acceptedAt: string | null
  orderId: string | null
  createdAt: string
}

export interface Message {
  id: string
  conversationId: string
  senderId: string | null
  type: MessageType
  body: string
  payload: BriefPayload | null
  attachmentName: string | null
  readAt: string | null
  createdAt: string
}

export type ConversationStatus = 'aktif' | 'ditutup'

export interface Conversation {
  id: string
  code: string
  customerId: string
  providerId: string
  status: ConversationStatus
  lastMessageAt: string
  createdAt: string
}

/** Satu baris di linimasa thread — pesan atau penawaran, diurutkan createdAt. */
export type ThreadItem =
  | { kind: 'pesan'; at: string; data: Message }
  | { kind: 'penawaran'; at: string; data: Offer }
