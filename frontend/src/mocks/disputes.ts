import type { Dispute, Escalation } from '@/types'

const hariLalu = (n: number, jam = 9) => {
  const d = new Date(Date.now() - n * 86_400_000)
  d.setHours(jam, 0, 0, 0)
  return d.toISOString()
}

export const mockDisputes: Dispute[] = [
  // terbuka — order o-3 lewat tenggat, customer kehilangan kabar
  {
    id: 'dsp-1',
    code: 'S1',
    orderId: 'o-3',
    openedBy: 'u-1',
    category: 'pekerjaan_berhenti',
    body: 'Sudah lewat dua hari dari tenggat dan tidak ada kabar sejak pembayaran dikonfirmasi. Saya minta kejelasan atau pengembalian dana.',
    status: 'terbuka',
    openedAt: hariLalu(1, 8),
    closedAt: null,
    decisions: [],
    attachmentNames: ['bukti-transfer.png', 'tangkapan-chat.png'],
  },
  // ditutup — dimenangkan customer
  {
    id: 'dsp-2',
    code: 'S2',
    orderId: 'o-7',
    openedBy: 'u-1',
    category: 'pembuat_jasa_hilang',
    body: 'Order sudah dibatalkan tapi penyedia tidak pernah membalas sama sekali.',
    status: 'ditutup',
    openedAt: hariLalu(39, 10),
    closedAt: hariLalu(35, 14),
    decisions: [
      {
        id: 'dd-1',
        disputeId: 'dsp-2',
        decision: 'dimenangkan_customer',
        decidedBy: 'u-2',
        note: 'Penyedia tidak merespons dalam 3×24 jam dan tidak ada bukti pekerjaan dikirim. Order dibatalkan, akun ditangguhkan sementara.',
        isFinal: true,
        createdAt: hariLalu(35, 14),
      },
    ],
    attachmentNames: ['tangkapan-chat.png'],
  },
]

export const mockEscalations: Escalation[] = [
  {
    id: 'esc-1',
    orderId: 'o-2',
    raisedBy: 'u-1',
    reason: 'Bukti transfer sudah diunggah 3 hari lalu, tapi pembayaran belum dikonfirmasi.',
    status: 'terbuka',
    handledBy: null,
    handledAt: null,
    createdAt: hariLalu(1, 9),
  },
]

export const sengketaTerbuka = () =>
  mockDisputes.filter((d) => d.status !== 'ditutup')
