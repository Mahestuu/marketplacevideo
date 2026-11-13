import type { User } from './user'

export type DisputeCategory =
  | 'pembuat_jasa_hilang'
  | 'bukti_tidak_dikonfirmasi'
  | 'hasil_tidak_sesuai'
  | 'pekerjaan_berhenti'
  | 'tidak_pernah_diterima'

export type DisputeStatus = 'terbuka' | 'diperiksa' | 'ditutup'

export type DisputeDecisionType =
  | 'dimenangkan_customer'
  | 'dimenangkan_penyedia'
  | 'damai'
  | 'ditangguhkan'

export interface DisputeDecision {
  id: number
  decision: DisputeDecisionType
  note: string
  isFinal: boolean
  decidedByName?: string | null
  createdAt: string
}

export interface DisputeAttachment {
  id: number
  fileUrl: string
  fileName: string
  uploadedBy: number
}

export interface Dispute {
  id: number
  code: string
  category: DisputeCategory
  categoryLabel: string
  body: string
  status: DisputeStatus
  openedAt: string
  closedAt: string | null
  orderCode?: string | null
  orderTitle?: string | null
  openedBy?: User
  decisions?: DisputeDecision[]
  attachments?: DisputeAttachment[]
}

export interface Escalation {
  id: number
  orderId: number
  raisedBy: number
  reason: string
  status: 'terbuka' | 'ditangani'
  handledBy: number | null
  handledAt: string | null
  createdAt: string
}
