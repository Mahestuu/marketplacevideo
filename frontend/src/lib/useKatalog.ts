import { useQuery } from '@tanstack/react-query'
import { api, isiArray, type Berhalaman } from '@/lib/api'
import type { EditorKartu, FormatVideo, KategoriInduk, UrutKatalog } from '@/types/katalog'

/** Satu kategori induk dengan anak-anaknya, untuk halaman kategori dua tingkat. */
export function useKategoriInduk(slug: string | undefined) {
  return useQuery({
    queryKey: ['kategori-induk', slug],
    queryFn: () => api<{ data: KategoriInduk }>(`/api/v1/categories/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
    staleTime: 5 * 60_000,
  })
}

export interface SaringanEditor {
  category?: string
  format?: FormatVideo
  sort?: UrutKatalog
  q?: string
  page?: number
}

/** Daftar kartu editor, tersaring kategori dan format. */
export function useEditorKatalog(saringan: SaringanEditor) {
  const params = new URLSearchParams()
  if (saringan.category) params.set('category', saringan.category)
  if (saringan.format && saringan.format !== 'keduanya') params.set('format', saringan.format)
  if (saringan.sort) params.set('sort', saringan.sort)
  if (saringan.q) params.set('q', saringan.q)
  if (saringan.page && saringan.page > 1) params.set('page', String(saringan.page))
  const qs = params.toString()

  return useQuery({
    queryKey: ['editor-katalog', saringan],
    queryFn: () =>
      api<Berhalaman<EditorKartu>>(`/api/v1/providers${qs ? `?${qs}` : ''}`).then((r) => isiArray(r)),
  })
}
