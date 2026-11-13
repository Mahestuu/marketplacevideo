import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { render, type RenderOptions } from '@testing-library/react'

/**
 * Komponen yang memanggil API diuji dengan klien query yang tidak mencoba
 * ulang — supaya kegagalan muncul sekali, bukan tiga kali, dan tes tetap cepat.
 */
export function renderTertutup(
  ui: ReactNode,
  { rute = '/', ...opsi }: RenderOptions & { rute?: string } = {},
) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[rute]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
    opsi,
  )
}
