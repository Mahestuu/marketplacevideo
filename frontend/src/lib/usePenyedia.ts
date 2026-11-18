import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Karya, ProfilEditor } from '@/types/katalog'

/** Profil publik editor. Tanpa auth — halaman ini harus bisa dibagikan. */
export function useProfilEditor(username: string | undefined) {
  return useQuery({
    queryKey: ['profil-editor', username],
    queryFn: () => api<{ data: ProfilEditor }>(`/api/v1/providers/${username}`).then((r) => r.data),
    enabled: Boolean(username),
    retry: false,
  })
}

/** Dinding karya. `format` kosong berarti semua karya. */
export function useKaryaEditor(username: string | undefined, format?: 'short' | 'long') {
  const qs = format ? `?format=${format}` : ''

  return useQuery({
    queryKey: ['karya-editor', username, format],
    queryFn: () =>
      api<{ data: Karya[] }>(`/api/v1/providers/${username}/portfolio${qs}`).then((r) => r.data),
    enabled: Boolean(username),
  })
}
