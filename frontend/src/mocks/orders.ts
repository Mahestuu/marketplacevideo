import type { Order, OrderEvent, Payment, Delivery, Review } from '@/types'

const hariLalu = (n: number, jam = 9) => {
  const d = new Date(Date.now() - n * 86_400_000)
  d.setHours(jam, 0, 0, 0)
  return d.toISOString()
}

const snapshot = (
  title: string,
  price: number,
  deliveryDays: number,
  revisions: number,
  includes: string[],
) => ({ title, price, deliveryDays, revisions, includes, note: '' })

export const mockOrders: Order[] = [
  // 1. menunggu_pembayaran — milik currentUser
  {
    id: 'o-1',
    code: 'A7K2',
    customerId: 'u-1',
    providerId: 'u-3',
    serviceId: 's-1',
    offerId: 'of-1',
    conversationId: 'cv-1',
    parentOrderId: null,
    snapshot: snapshot(
      'Potong podcast jadi 5 klip vertikal',
      850_000,
      4,
      2,
      ['5 klip 9:16', 'Subtitle Indonesia', 'Berkas akhir MP4'],
    ),
    price: 850_000,
    amountPaid: 0,
    status: 'menunggu_pembayaran',
    deadlineAt: null,
    revisionUsed: 0,
    revisionLimit: 2,
    createdAt: hariLalu(1, 10),
    completedAt: null,
  },

  // 2. menunggu_konfirmasi — bukti sudah diunggah, penyedia belum konfirmasi
  {
    id: 'o-2',
    code: 'B3M9',
    customerId: 'u-1',
    providerId: 'u-4',
    serviceId: 's-3',
    offerId: 'of-2',
    conversationId: 'cv-2',
    parentOrderId: null,
    snapshot: snapshot('Animasi logo 5 detik', 450_000, 3, 2, [
      'Video 5 detik',
      'Latar transparan (ProRes)',
      'MP4',
    ]),
    price: 450_000,
    amountPaid: 0,
    status: 'menunggu_konfirmasi',
    deadlineAt: null,
    revisionUsed: 0,
    revisionLimit: 2,
    createdAt: hariLalu(5, 14),
    completedAt: null,
  },

  // 3. dikerjakan — lewat tenggat (terlambat)
  {
    id: 'o-3',
    code: 'C8P4',
    customerId: 'u-1',
    providerId: 'u-3',
    serviceId: 's-2',
    offerId: 'of-3',
    conversationId: 'cv-1',
    parentOrderId: null,
    snapshot: snapshot('Iklan TikTok 30 detik untuk produk', 1_200_000, 5, 2, [
      'Video 30 detik',
      'Subtitle',
      '2 versi hook',
    ]),
    price: 1_200_000,
    amountPaid: 1_200_000,
    status: 'dikerjakan',
    deadlineAt: hariLalu(2, 23),
    revisionUsed: 0,
    revisionLimit: 2,
    createdAt: hariLalu(9, 8),
    completedAt: null,
  },

  // 4. menunggu_tinjauan — hasil sudah dikirim
  {
    id: 'o-4',
    code: 'D1Q7',
    customerId: 'u-1',
    providerId: 'u-5',
    serviceId: 's-5',
    offerId: 'of-4',
    conversationId: 'cv-3',
    parentOrderId: null,
    snapshot: snapshot('Potong podcast jadi 3 klip', 400_000, 3, 1, [
      '3 klip 9:16',
      'Subtitle',
      'Berkas akhir MP4',
    ]),
    price: 400_000,
    amountPaid: 400_000,
    status: 'menunggu_tinjauan',
    deadlineAt: hariLalu(-1, 23),
    revisionUsed: 0,
    revisionLimit: 1,
    createdAt: hariLalu(6, 11),
    completedAt: null,
  },

  // 5. revisi — revisi terpakai 1 dari 1
  {
    id: 'o-5',
    code: 'E5R3',
    customerId: 'u-1',
    providerId: 'u-3',
    serviceId: 's-7',
    offerId: 'of-5',
    conversationId: 'cv-1',
    parentOrderId: null,
    snapshot: snapshot('Video testimoni 45 detik', 650_000, 4, 2, [
      'Video 45 detik',
      'Subtitle',
      'Teks kunci',
    ]),
    price: 650_000,
    amountPaid: 650_000,
    status: 'revisi',
    deadlineAt: hariLalu(-1, 23),
    revisionUsed: 1,
    revisionLimit: 2,
    createdAt: hariLalu(12, 9),
    completedAt: null,
  },

  // 6. selesai — dengan ulasan
  {
    id: 'o-6',
    code: 'F2T8',
    customerId: 'u-1',
    providerId: 'u-4',
    serviceId: 's-4',
    offerId: 'of-6',
    conversationId: 'cv-2',
    parentOrderId: null,
    snapshot: snapshot('Animasi explainer 30 detik', 2_500_000, 7, 3, [
      'Video 30 detik',
      'Ilustrasi 2D',
      'Voice-over',
    ]),
    price: 2_500_000,
    amountPaid: 2_500_000,
    status: 'selesai',
    deadlineAt: hariLalu(20, 23),
    revisionUsed: 1,
    revisionLimit: 3,
    createdAt: hariLalu(30, 10),
    completedAt: hariLalu(21, 16),
  },

  // 7. dibatalkan
  {
    id: 'o-7',
    code: 'G9U1',
    customerId: 'u-1',
    providerId: 'u-8',
    serviceId: null,
    offerId: 'of-7',
    conversationId: 'cv-4',
    parentOrderId: null,
    snapshot: snapshot('Video promosi cepat', 300_000, 2, 1, ['Video 20 detik']),
    price: 300_000,
    amountPaid: 0,
    status: 'dibatalkan',
    deadlineAt: null,
    revisionUsed: 0,
    revisionLimit: 1,
    createdAt: hariLalu(40, 13),
    completedAt: null,
  },

  // 8. dikerjakan — order untuk currentProvider (masuk ke antrean kerja dia)
  {
    id: 'o-8',
    code: 'H4V6',
    customerId: 'u-9',
    providerId: 'u-3',
    serviceId: 's-1',
    offerId: 'of-8',
    conversationId: 'cv-5',
    parentOrderId: null,
    snapshot: snapshot('Potong podcast jadi 5 klip vertikal', 900_000, 4, 2, [
      '5 klip 9:16',
      'Subtitle Indonesia',
    ]),
    price: 900_000,
    amountPaid: 900_000,
    status: 'dikerjakan',
    deadlineAt: hariLalu(-3, 23),
    revisionUsed: 0,
    revisionLimit: 2,
    createdAt: hariLalu(3, 15),
    completedAt: null,
  },
]

export const mockOrderEvents: OrderEvent[] = [
  // o-6: linimasa lengkap sampai selesai
  { id: 'ev-1', orderId: 'o-6', fromStatus: null, toStatus: 'menunggu_pembayaran', actorId: null, note: 'Order dibuat dari penawaran F2T8', createdAt: hariLalu(30, 10) },
  { id: 'ev-2', orderId: 'o-6', fromStatus: 'menunggu_pembayaran', toStatus: 'menunggu_konfirmasi', actorId: 'u-1', note: 'Bukti transfer diunggah', createdAt: hariLalu(30, 12) },
  { id: 'ev-3', orderId: 'o-6', fromStatus: 'menunggu_konfirmasi', toStatus: 'dikerjakan', actorId: 'u-4', note: 'Dana diterima', createdAt: hariLalu(30, 15) },
  { id: 'ev-4', orderId: 'o-6', fromStatus: 'dikerjakan', toStatus: 'menunggu_tinjauan', actorId: 'u-4', note: 'Hasil versi 1 dikirim', createdAt: hariLalu(24, 11) },
  { id: 'ev-5', orderId: 'o-6', fromStatus: 'menunggu_tinjauan', toStatus: 'revisi', actorId: 'u-1', note: 'Minta tempo musik diperlambat', createdAt: hariLalu(23, 9) },
  { id: 'ev-6', orderId: 'o-6', fromStatus: 'revisi', toStatus: 'menunggu_tinjauan', actorId: 'u-4', note: 'Hasil versi 2 dikirim', createdAt: hariLalu(22, 14) },
  { id: 'ev-7', orderId: 'o-6', fromStatus: 'menunggu_tinjauan', toStatus: 'selesai', actorId: 'u-1', note: 'Customer menyetujui hasil', createdAt: hariLalu(21, 16) },

  // o-3: berhenti di dikerjakan, dan sudah lewat tenggat
  { id: 'ev-8', orderId: 'o-3', fromStatus: null, toStatus: 'menunggu_pembayaran', actorId: null, note: 'Order dibuat dari penawaran C8P4', createdAt: hariLalu(9, 8) },
  { id: 'ev-9', orderId: 'o-3', fromStatus: 'menunggu_pembayaran', toStatus: 'menunggu_konfirmasi', actorId: 'u-1', note: 'Bukti transfer diunggah', createdAt: hariLalu(9, 10) },
  { id: 'ev-10', orderId: 'o-3', fromStatus: 'menunggu_konfirmasi', toStatus: 'dikerjakan', actorId: 'u-3', note: 'Dana diterima', createdAt: hariLalu(9, 13) },
]

export const mockPayments: Payment[] = [
  { id: 'pay-1', orderId: 'o-3', method: 'transfer', amount: 1_200_000, proofUrl: null, senderName: 'Rani Puspita', senderBank: 'BCA', confirmedAt: hariLalu(9, 13), confirmedBy: 'u-3', createdAt: hariLalu(9, 10) },
  { id: 'pay-2', orderId: 'o-4', method: 'transfer', amount: 400_000, proofUrl: null, senderName: 'Rani Puspita', senderBank: 'BCA', confirmedAt: hariLalu(6, 12), confirmedBy: 'u-5', createdAt: hariLalu(6, 9) },
  { id: 'pay-3', orderId: 'o-5', method: 'transfer', amount: 650_000, proofUrl: null, senderName: 'Rani Puspita', senderBank: 'BCA', confirmedAt: hariLalu(12, 11), confirmedBy: 'u-3', createdAt: hariLalu(12, 8) },
  { id: 'pay-4', orderId: 'o-6', method: 'transfer', amount: 2_500_000, proofUrl: null, senderName: 'Rani Puspita', senderBank: 'BCA', confirmedAt: hariLalu(30, 15), confirmedBy: 'u-4', createdAt: hariLalu(30, 12) },
  // pembayaran terpecah: dua baris untuk satu order
  { id: 'pay-5', orderId: 'o-8', method: 'transfer', amount: 500_000, proofUrl: null, senderName: 'Nadia Rahma', senderBank: 'Mandiri', confirmedAt: hariLalu(3, 14), confirmedBy: 'u-3', createdAt: hariLalu(3, 11) },
  { id: 'pay-6', orderId: 'o-8', method: 'transfer', amount: 400_000, proofUrl: null, senderName: 'Nadia Rahma', senderBank: 'Mandiri', confirmedAt: hariLalu(3, 14), confirmedBy: 'u-3', createdAt: hariLalu(3, 12) },
  // bukti diunggah, belum dikonfirmasi
  { id: 'pay-7', orderId: 'o-2', method: 'transfer', amount: 450_000, proofUrl: null, senderName: 'Rani Puspita', senderBank: 'BCA', confirmedAt: null, confirmedBy: null, createdAt: hariLalu(2, 9) },
]

export const mockDeliveries: Delivery[] = [
  { id: 'd-1', orderId: 'o-4', fileName: 'podcast-3klip-v1.zip', note: 'Versi pertama, subtitle sudah menempel.', version: 1, createdAt: hariLalu(1, 20) },
  { id: 'd-2', orderId: 'o-6', fileName: 'explainer-v2.mp4', note: 'Tempo musik diperlambat sesuai catatan.', version: 2, createdAt: hariLalu(22, 14) },
  { id: 'd-3', orderId: 'o-5', fileName: 'testimoni-v1.mp4', note: 'Versi pertama.', version: 1, createdAt: hariLalu(4, 17) },
]

export const mockReviews: Review[] = [
  {
    id: 'r-1',
    orderId: 'o-6',
    customerId: 'u-1',
    providerId: 'u-4',
    rating: 5,
    body: 'Animasi bersih, dan sabar waktu minta revisi tempo musik. Hasilnya dipakai untuk peluncuran dan berjalan baik.',
    providerReply: 'Terima kasih, Rani. Senang bisa membantu peluncuran.',
    createdAt: hariLalu(21, 18),
  },
]

export const pesanOrder = (orderId: string) =>
  mockOrderEvents
    .filter((e) => e.orderId === orderId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

export const orderMilik = (userId: string) =>
  mockOrders.filter((o) => o.customerId === userId)

export const orderUntuk = (providerId: string) =>
  mockOrders.filter((o) => o.providerId === providerId)

export const orderAktif = (userId: string) =>
  mockOrders.filter(
    (o) =>
      o.customerId === userId &&
      o.status !== 'selesai' &&
      o.status !== 'dibatalkan',
  )

/** Status yang dianggap masih berjalan (belum terminal). */
export const statusBerjalan = [
  'menunggu_pembayaran',
  'menunggu_konfirmasi',
  'dikerjakan',
  'menunggu_tinjauan',
  'revisi',
] as const
