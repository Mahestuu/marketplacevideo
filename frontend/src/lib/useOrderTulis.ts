import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

/**
 * Semua tombol yang mengubah status order. Tiap mutasi menginvalidasi daftar
 * order dan detail order — status yang tertinggal di layar setelah tombol
 * ditekan adalah kebohongan yang paling cepat terlihat.
 */
function segarkan(qc: ReturnType<typeof useQueryClient>, kode?: string) {
  void qc.invalidateQueries({ queryKey: ['order-satu'] })
  void qc.invalidateQueries({ queryKey: ['order'] })
  void qc.invalidateQueries({ queryKey: ['order-aktif'] })
  if (kode) void qc.invalidateQueries({ queryKey: ['order-satu', kode] })
}

export function useUnggahBukti(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: {
      amount: number
      senderName?: string
      senderBank?: string
      berkas: File
    }) => {
      const fd = new FormData()
      fd.append('amount', String(nilai.amount))
      if (nilai.senderName) fd.append('senderName', nilai.senderName)
      if (nilai.senderBank) fd.append('senderBank', nilai.senderBank)
      fd.append('proof', nilai.berkas)

      return api(`/api/v1/orders/${kode}/payments`, { method: 'POST', body: fd })
    },
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useKonfirmasiBayar(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: () => api(`/api/v1/orders/${kode}/confirm`, { method: 'POST' }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useTolakBayar(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (reason: string) =>
      api(`/api/v1/orders/${kode}/reject-payment`, { method: 'POST', body: { reason } }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useKirimHasil(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: { fileUrl: string; note?: string }) =>
      api(`/api/v1/orders/${kode}/deliveries`, { method: 'POST', body: nilai }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useSetujuiHasil(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: () => api(`/api/v1/orders/${kode}/approve`, { method: 'POST' }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useMintaRevisi(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (reason: string) =>
      api(`/api/v1/orders/${kode}/request-revision`, { method: 'POST', body: { reason } }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useBatalkanOrder(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: () => api(`/api/v1/orders/${kode}/cancel`, { method: 'POST' }),
    onSuccess: () => segarkan(qc, kode),
  })
}

export function useBeriUlasan(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: { rating: number; body?: string }) =>
      api(`/api/v1/orders/${kode}/review`, { method: 'POST', body: nilai }),
    onSuccess: () => {
      segarkan(qc, kode)
      void qc.invalidateQueries({ queryKey: ['profil-editor'] })
    },
  })
}
