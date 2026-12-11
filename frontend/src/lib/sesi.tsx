import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type ApiError } from '@/lib/api'
import type { PenggunaMasuk } from '@/types'

interface JawabanAuth {
  user: PenggunaMasuk
}

interface NilaiSesi {
  pengguna: PenggunaMasuk | null
  memuat: boolean
  masuk: (email: string, password: string) => Promise<PenggunaMasuk>
  daftar: (data: {
    name: string
    email: string
    password: string
    password_confirmation: string
    accountType?: 'customer' | 'provider'
  }) => Promise<PenggunaMasuk>
  keluar: () => Promise<void>
  galat: ApiError | null
}

const KonteksSesi = createContext<NilaiSesi | null>(null)

export function PenyediaSesi({ children }: { children: ReactNode }) {
  const qc = useQueryClient()

  const sesi = useQuery({
    queryKey: ['sesi'],
    queryFn: async () => {
      try {
        const res = await api<JawabanAuth>('/api/v1/auth/me')
        return res.user
      } catch (e) {
        // 401 adalah keadaan normal untuk tamu, bukan kegagalan.
        if ((e as ApiError).status === 401) return null
        throw e
      }
    },
    staleTime: 60_000,
    retry: false,
  })

  const masukMut = useMutation({
    mutationFn: (v: { email: string; password: string }) =>
      api<JawabanAuth>('/api/v1/auth/login', { body: v }),
    onSuccess: (res) => qc.setQueryData(['sesi'], res.user),
  })

  const daftarMut = useMutation({
    mutationFn: (v: {
      name: string
      email: string
      password: string
      password_confirmation: string
      accountType?: 'customer' | 'provider'
    }) => api<JawabanAuth>('/api/v1/auth/register', { body: v }),
    onSuccess: (res) => qc.setQueryData(['sesi'], res.user),
  })

  const keluarMut = useMutation({
    mutationFn: () => api<{ message: string }>('/api/v1/auth/logout', { body: {} }),
    onSuccess: () => {
      qc.setQueryData(['sesi'], null)
    },
  })

  const masuk = useCallback(
    async (email: string, password: string) => masukMut.mutateAsync({ email, password }).then((r) => r.user),
    [masukMut],
  )

  const daftar = useCallback(
    async (data: { name: string; email: string; password: string; password_confirmation: string }) =>
      daftarMut.mutateAsync(data).then((r) => r.user),
    [daftarMut],
  )

  const keluar = useCallback(async () => {
    try {
      await keluarMut.mutateAsync()
    } catch {
      // Abaikan bila server mengembalikan galat atau sesi sudah kedaluwarsa.
    } finally {
      qc.setQueryData(['sesi'], null)
      qc.removeQueries({ queryKey: ['sesi'] })
      qc.clear()
    }
  }, [keluarMut, qc])

  const nilai = useMemo<NilaiSesi>(
    () => ({
      pengguna: sesi.data ?? null,
      memuat: sesi.isLoading,
      masuk,
      daftar,
      keluar,
      galat: (masukMut.error ?? daftarMut.error) as ApiError | null,
    }),
    [sesi.data, sesi.isLoading, masuk, daftar, keluar, masukMut.error, daftarMut.error],
  )

  return <KonteksSesi.Provider value={nilai}>{children}</KonteksSesi.Provider>
}

export function useSesi(): NilaiSesi {
  const nilai = useContext(KonteksSesi)
  if (!nilai) throw new Error('useSesi dipakai di luar PenyediaSesi.')
  return nilai
}
