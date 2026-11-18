import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Conversation, LinimasaItem, Message } from '@/types/offer'

/**
 * Polling 5 detik selama tab terlihat. Tanpa WebSocket, ini yang membuat
 * percakapan terasa hidup — dan berhenti sendiri saat tab ditinggal supaya
 * tidak memboroskan kuota orang yang membuka sepuluh tab.
 */
const JEDA_POLLING = 5000

function saatTerlihat(): number | false {
  if (typeof document === 'undefined') return JEDA_POLLING
  return document.visibilityState === 'visible' ? JEDA_POLLING : false
}

export function usePercakapanSatu(kode: string | undefined) {
  return useQuery({
    queryKey: ['percakapan-satu', kode],
    enabled: Boolean(kode),
    refetchInterval: saatTerlihat,
    queryFn: () => api<{ data: Conversation }>(`/api/v1/conversations/${kode}`).then((r) => r.data),
  })
}

export function useDaftarPercakapan() {
  return useQuery({
    queryKey: ['percakapan'],
    refetchInterval: saatTerlihat,
    queryFn: () => api<{ data: Conversation[] }>('/api/v1/conversations').then((r) => r.data),
  })
}

/** Kirim pesan dengan pembaruan optimistis: teks tampil sebelum server menjawab. */
export function useKirimPesan(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (body: string) =>
      api<{ data: Message }>(`/api/v1/conversations/${kode}/messages`, {
        method: 'POST',
        body: { body },
      }),

    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: ['percakapan-satu', kode] })
      // Nilai tersimpan adalah Conversation itu sendiri, bukan { data: ... } —
      // queryFn sudah membuka bungkusnya. Membacanya sebagai berlapis membuat
      // pembaruan optimistis melempar galat tepat saat pesan dikirim.
      const sebelumnya = qc.getQueryData<Conversation>(['percakapan-satu', kode])

      if (sebelumnya) {
        const sementara: LinimasaItem = {
          jenis: 'pesan',
          id: -Date.now(),
          createdAt: new Date().toISOString(),
          data: {
            id: -Date.now(),
            type: 'teks',
            body,
            payload: null,
            senderId: null,
            createdAt: new Date().toISOString(),
          },
        }

        qc.setQueryData<Conversation>(['percakapan-satu', kode], {
          ...sebelumnya,
          linimasa: [...(sebelumnya.linimasa ?? []), sementara],
        })
      }

      return { sebelumnya }
    },

    onError: (_e, _v, konteks) => {
      if (konteks?.sebelumnya) {
        qc.setQueryData(['percakapan-satu', kode], konteks.sebelumnya)
      }
    },

    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['percakapan-satu', kode] })
      void qc.invalidateQueries({ queryKey: ['percakapan'] })
    },
  })
}

export function useTandaiDibaca(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: () =>
      api<{ dibaca: number }>(`/api/v1/conversations/${kode}/read`, { method: 'POST' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['percakapan'] })
    },
  })
}

export function useKirimPenawaran(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: {
      price: number
      deliveryDays: number
      revisions: number
      revisionDays?: number
      includes?: string[]
      note?: string | null
      serviceId?: number | null
    }) =>
      api(`/api/v1/conversations/${kode}/offers`, { method: 'POST', body: nilai }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['percakapan-satu', kode] })
      void qc.invalidateQueries({ queryKey: ['penawaran'] })
    },
  })
}

export function useTerimaPenawaran(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (kodePenawaran: string) =>
      api<{ orderCode: string }>(`/api/v1/offers/${kodePenawaran}/accept`, { method: 'POST' }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['percakapan-satu', kode] })
      void qc.invalidateQueries({ queryKey: ['penawaran'] })
      void qc.invalidateQueries({ queryKey: ['order'] })
    },
  })
}

export function useTolakPenawaran(kode: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({ kodePenawaran, reason }: { kodePenawaran: string; reason?: string }) =>
      api(`/api/v1/offers/${kodePenawaran}/reject`, {
        method: 'POST',
        body: { reason: reason ?? null },
      }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['percakapan-satu', kode] })
      void qc.invalidateQueries({ queryKey: ['penawaran'] })
    },
  })
}

export function useMulaiPercakapan() {
  return useMutation({
    mutationFn: (nilai: { serviceId?: number; providerId?: number }) =>
      api<{ code: string; dibuat: boolean; draft: string | null }>('/api/v1/conversations', {
        method: 'POST',
        body: nilai,
      }),
  })
}
