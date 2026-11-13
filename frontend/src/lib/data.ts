import { useQuery } from '@tanstack/react-query'
import { api, isiArray, type Berhalaman } from '@/lib/api'
import type { Category, Conversation, Dispute, Offer, Order, Service } from '@/types'

/** Kategori publik, sudah berbentuk pohon dua tingkat. */
export function useKategori() {
  return useQuery({
    queryKey: ['kategori'],
    queryFn: () => api<{ data: Category[] }>('/api/v1/categories').then((r) => r.data),
    staleTime: 5 * 60_000,
  })
}

export interface SaringanLayanan {
  category?: string
  q?: string
  sort?: 'baru' | 'murah' | 'mahal' | 'populer'
  provider?: number
}

export function useLayanan(saringan: SaringanLayanan = {}) {
  const params = new URLSearchParams()
  if (saringan.category) params.set('category', saringan.category)
  if (saringan.q) params.set('q', saringan.q)
  if (saringan.sort) params.set('sort', saringan.sort)
  if (saringan.provider) params.set('provider', String(saringan.provider))
  const qs = params.toString()

  return useQuery({
    queryKey: ['layanan', saringan],
    queryFn: () =>
      api<Berhalaman<Service>>(`/api/v1/services${qs ? `?${qs}` : ''}`).then((r) => isiArray(r)),
  })
}

export function useLayananSatu(slug: string | undefined) {
  return useQuery({
    queryKey: ['layanan-satu', slug],
    queryFn: () => api<{ data: Service }>(`/api/v1/services/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  })
}

export function useOrder(status?: string) {
  return useQuery({
    queryKey: ['order', status ?? 'semua'],
    queryFn: () => {
      const qs = status ? `?status=${status}` : ''
      return api<Berhalaman<Order>>(`/api/v1/orders${qs}`).then((r) => isiArray(r))
    },
  })
}

export function useOrderSatu(kode: string | undefined) {
  return useQuery({
    queryKey: ['order-satu', kode],
    queryFn: () => api<{ data: Order }>(`/api/v1/orders/${kode}`).then((r) => r.data),
    enabled: Boolean(kode),
  })
}

export function usePercakapan() {
  return useQuery({
    queryKey: ['percakapan'],
    queryFn: () => api<{ data: Conversation[] }>('/api/v1/conversations').then((r) => r.data),
  })
}

export function usePercakapanSatu(kode: string | undefined) {
  return useQuery({
    queryKey: ['percakapan-satu', kode],
    queryFn: () => api<{ data: Conversation }>(`/api/v1/conversations/${kode}`).then((r) => r.data),
    enabled: Boolean(kode),
    // Percakapan berubah cepat; segarkan selama tab terlihat.
    refetchInterval: 5_000,
  })
}

export function usePenawaran() {
  return useQuery({
    queryKey: ['penawaran'],
    queryFn: () => api<{ data: Offer[] }>('/api/v1/offers').then((r) => r.data),
  })
}

export function useSengketa() {
  return useQuery({
    queryKey: ['sengketa'],
    queryFn: () => api<{ data: Dispute[] }>('/api/v1/disputes').then((r) => r.data),
  })
}

export interface RingkasanAdmin {
  pendingVerifications: number
  openDisputes: number
  totalUsers: number
  activeOrders: number
  lateOrders: number
}

export function useRingkasanAdmin() {
  return useQuery({
    queryKey: ['admin-ringkasan'],
    queryFn: () => api<{ data: RingkasanAdmin }>('/api/v1/admin/summary').then((r) => r.data),
  })
}

export function useAntreanVerifikasi() {
  return useQuery({
    queryKey: ['admin-verifikasi'],
    queryFn: () =>
      api<{ data: Array<{
        id: number
        displayName: string
        bio: string
        skills: string[]
        city: string
        avatarUrl: string | null
        ratingAvg: number
        reviewCount: number
        ordersDone: number
        disputesLost: number
        verificationStatus: string
        verifiedAt: string | null
      }> }>('/api/v1/admin/verifications').then((r) => r.data),
  })
}

export interface RingkasanPenyedia {
  activeOrders: number
  lateOrders: number
  pendingOffers: number
  earnings: number
  earningsThisMonth: number
  services: number
}

export function useRingkasanPenyedia() {
  return useQuery({
    queryKey: ['penyedia-ringkasan'],
    queryFn: () => api<{ data: RingkasanPenyedia }>('/api/v1/provider/summary').then((r) => r.data),
  })
}

export interface BarisPengguna {
  id: number
  name: string
  email: string
  role: 'user' | 'admin' | 'super_admin'
  status: 'aktif' | 'tertunda' | 'ditangguhkan'
  avatarUrl: string | null
  inisial: string
  verificationStatus: string | null
  createdAt: string
}

export function usePengguna(cari = '', peran = '') {
  return useQuery({
    queryKey: ['admin-pengguna', cari, peran],
    queryFn: () => {
      const p = new URLSearchParams()
      if (cari) p.set('q', cari)
      if (peran) p.set('role', peran)
      const qs = p.toString()
      return api<{ data: BarisPengguna[]; total: number }>(
        `/api/v1/admin/users${qs ? `?${qs}` : ''}`,
      )
    },
  })
}
