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
  id: string
  disputeId: string
  decision: DisputeDecisionType
  decidedBy: string
  note: string
  isFinal: boolean
  createdAt: string
}

export interface Dispute {
  id: string
  code: string
  orderId: string
  openedBy: string
  category: DisputeCategory
  body: string
  status: DisputeStatus
  openedAt: string
  closedAt: string | null
  decisions: DisputeDecision[]
  attachmentNames: string[]
}

export interface Escalation {
  id: string
  orderId: string
  raisedBy: string
  reason: string
  status: 'terbuka' | 'ditangani'
  handledBy: string | null
  handledAt: string | null
  createdAt: string
}
