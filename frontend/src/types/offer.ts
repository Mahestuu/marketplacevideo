import type { User } from './user'

export type OfferStatus =
  | 'terkirim'
  | 'digantikan'
  | 'diterima'
  | 'ditolak'
  | 'ditutup'
  | 'kedaluwarsa'

export type MessageType = 'teks' | 'brief' | 'sistem'

/** Isi brief. Bentuk bebas — backend menyimpan JSON apa adanya. */
export interface BriefPayload {
  ringkas?: string
  referensi?: string
  tenggat?: string
  platform?: string
  durasiTarget?: string
  gaya?: string
  catatan?: string
  lampiranNama?: string | null
}

export interface Offer {
  id: number
  code: string
  status: OfferStatus
  brief: BriefPayload | null
  price: number
  currency: 'IDR'
  deliveryDays: number
  revisions: number
  revisionDays: number
  includes: string[]
  note: string | null
  expiresAt: string
  createdAt: string
  conversationCode?: string | null
  createdBy?: User
}

export interface Message {
  id: number
  type: MessageType
  body: string
  payload: BriefPayload | null
  senderId: number | null
  senderName?: string | null
  createdAt: string
}

export type ConversationStatus = 'aktif' | 'ditutup'

export interface Conversation {
  id: number
  code: string
  status: ConversationStatus
  lastMessageAt: string | null
  customer?: User
  provider?: User
  lastMessage?: Message | null
  unreadCount?: number
  messages?: Message[]
  /** Pesan dan penawaran dijalin berdasarkan waktu — inilah urutan sebenarnya. */
  linimasa?: LinimasaItem[]
}

/**
 * Satu baris thread. `jenis` menentukan komponen mana yang dirender; `data`
 * berisi bentuk asli pesan atau penawaran, bukan bentuk seragam.
 */
export type LinimasaItem =
  | { jenis: 'pesan'; id: number; createdAt: string; data: Message }
  | { jenis: 'penawaran'; id: number; createdAt: string; data: Offer }
