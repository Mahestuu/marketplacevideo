import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, isiArray } from './api'

/**
 * Hook tindakan admin.
 *
 * Setiap mutasi menyegarkan seluruh kunci yang mungkin menampilkan keadaan
 * lama: antrean verifikasi, daftar sengketa, ringkasan, daftar pengguna. Satu
 * keputusan admin mengubah beberapa layar sekaligus, dan layar yang masih
 * memperlihatkan keadaan lama setelah keputusan dibuat adalah kebohongan kecil
 * yang membuat admin menekan tombol yang sama dua kali.
 */

function segarkanBanyak(qc: ReturnType<typeof useQueryClient>, kunci: string[]) {
  for (const k of kunci) {
    void qc.invalidateQueries({ queryKey: [k] })
  }
}

export function useSetujuiVerifikasi() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      api<{ data: unknown }>(`/api/v1/admin/verifications/${id}/approve`, { method: 'POST' }),
    onSuccess: () => segarkanBanyak(qc, ['admin-verifikasi', 'admin-ringkasan', 'admin-pengguna']),
  })
}

export function useTolakVerifikasi() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      api<{ data: unknown }>(`/api/v1/admin/verifications/${id}/reject`, {
        method: 'POST',
        body: { note },
      }),
    onSuccess: () => segarkanBanyak(qc, ['admin-verifikasi', 'admin-ringkasan', 'admin-pengguna']),
  })
}

export function usePutuskanSengketa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      code,
      decision,
      note,
    }: {
      code: string
      decision: 'pelanggan' | 'penyedia' | 'damai'
      note: string
    }) =>
      api<{ data: unknown }>(`/api/v1/admin/disputes/${code}/decide`, {
        method: 'POST',
        body: { decision, note },
      }),
    onSuccess: () =>
      segarkanBanyak(qc, ['sengketa', 'admin-ringkasan', 'order-satu', 'order']),
  })
}

export function useTangguhkanAkun() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      api<{ data: unknown }>(`/api/v1/admin/users/${id}/suspend`, { method: 'POST', body: { reason } }),
    onSuccess: () => segarkanBanyak(qc, ['admin-pengguna', 'admin-ringkasan']),
  })
}

export function usePulihkanAkun() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      api<{ data: unknown }>(`/api/v1/admin/users/${id}/reinstate`, { method: 'POST' }),
    onSuccess: () => segarkanBanyak(qc, ['admin-pengguna', 'admin-ringkasan']),
  })
}

export function useTutupEskalasi() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      api<{ data: unknown }>(`/api/v1/admin/escalations/${id}/resolve`, {
        method: 'POST',
        body: { note },
      }),
    onSuccess: () => segarkanBanyak(qc, ['admin-ringkasan', 'sengketa']),
  })
}

export interface PengaturanBaris {
  key: string
  value: string | null
  type: string
  label: string | null
}

export function usePengaturan() {
  return useQuery({
    queryKey: ['admin-pengaturan'],
    queryFn: async () => {
      const j = await api<{ data: PengaturanBaris[] }>('/api/v1/admin/settings')
      return isiArray(j as unknown as { data: PengaturanBaris[] })
    },
  })
}

export function useUbahPengaturan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      api<{ data: unknown }>(`/api/v1/admin/settings/${encodeURIComponent(key)}`, {
        method: 'PUT',
        body: { value },
      }),
    onSuccess: () => segarkanBanyak(qc, ['admin-pengaturan']),
  })
}

export interface AuditBaris {
  id: number
  action: string
  actorName: string | null
  targetType: string | null
  targetId: number | null
  meta: Record<string, unknown> | null
  createdAt: string
}

export function useAudit(aksi?: string) {
  return useQuery({
    queryKey: ['admin-audit', aksi ?? 'semua'],
    queryFn: async () => {
      const q = aksi ? `?action=${encodeURIComponent(aksi)}` : ''
      const j = await api<{ data: AuditBaris[] }>(`/api/v1/admin/audit${q}`)
      return isiArray(j as unknown as { data: AuditBaris[] })
    },
  })
}

export function useBukaSengketa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      orderCode,
      category,
      body,
    }: {
      orderCode: string
      category: string
      body: string
    }) =>
      api<{ data: unknown }>(`/api/v1/orders/${orderCode}/disputes`, {
        method: 'POST',
        body: { category, body },
      }),
    onSuccess: () =>
      segarkanBanyak(qc, ['sengketa', 'order-satu', 'order', 'order-aktif', 'sengketa']),
  })
}

export function useBalasSengketa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ code, body }: { code: string; body: string }) =>
      api<{ data: unknown }>(`/api/v1/disputes/${code}/reply`, { method: 'POST', body: { body } }),
    onSuccess: () => segarkanBanyak(qc, ['sengketa-satu', 'sengketa']),
  })
}
