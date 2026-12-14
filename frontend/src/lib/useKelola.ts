import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

/** Bentuk yang diterima POST/PUT /provider/services. Nama kunci mengikuti API. */
export interface MasukanLayanan {
  title: string
  categoryId: number
  description: string
  priceFrom: number
  deliveryDays: number
  revisions: number
  format: 'short' | 'long' | 'keduanya'
  includes?: string[]
}

/**
 * Layanan milik sendiri.
 *
 * Katalog publik dan daftar milik penyedia membaca kunci cache yang berbeda,
 * jadi keduanya dibuang setelah menulis — kalau tidak, layanan baru tidak
 * muncul di /kategori sampai halaman dimuat ulang.
 */
export function useSimpanLayanan() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: MasukanLayanan) =>
      api('/api/v1/provider/services', { method: 'POST', body: nilai }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['layanan'] })
      void qc.invalidateQueries({ queryKey: ['penyedia-ringkasan'] })
      void qc.invalidateQueries({ queryKey: ['kategori'] })
    },
  })
}

export function useUbahLayanan() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...nilai }: MasukanLayanan & { id: number }) =>
      api(`/api/v1/provider/services/${id}`, { method: 'PUT', body: nilai }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['layanan'] })
      void qc.invalidateQueries({ queryKey: ['penyedia-ringkasan'] })
    },
  })
}

/** Hapus berarti sembunyikan: riwayat order merujuk layanan lewat snapshot. */
export function useSembunyikanLayanan() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api(`/api/v1/provider/services/${id}`, { method: 'DELETE' }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['layanan'] })
      void qc.invalidateQueries({ queryKey: ['penyedia-ringkasan'] })
      void qc.invalidateQueries({ queryKey: ['kategori'] })
    },
  })
}

export interface MasukanKategori {
  name: string
  icon?: string | null
  parentId?: number | null
  sort?: number
  isActive?: boolean
}

/** Kategori dua tingkat. Beranda hanya memakai tingkat induk. */
export function useSimpanKategori() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (nilai: MasukanKategori) =>
      api('/api/v1/admin/categories', { method: 'POST', body: nilai }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['kategori'] })
    },
  })
}

export function useHapusKategori() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api(`/api/v1/admin/categories/${id}`, { method: 'DELETE' }),

    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['kategori'] })
    },
  })
}
