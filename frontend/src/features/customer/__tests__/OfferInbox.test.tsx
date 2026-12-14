import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { OfferInbox } from '../OfferInbox'
import type { Offer } from '@/types'

const terima = vi.fn()
const navigate = vi.fn()

vi.mock('@/lib/usePercakapan', () => ({
  useTerimaPenawaran: () => ({ mutateAsync: terima }),
}))

vi.mock('react-router', async () => {
  const asli = await vi.importActual<typeof import('react-router')>('react-router')
  return { ...asli, useNavigate: () => navigate }
})

const penawaran = (ubah: Partial<Offer> = {}): Offer =>
  ({
    id: 1,
    code: 'OF-1',
    conversationCode: 'C1',
    price: 850000,
    deliveryDays: 4,
    revisions: 2,
    note: 'Lima klip 9:16, subtitle, tanpa watermark.',
    status: 'terkirim',
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
    expiresAt: new Date(Date.now() + 5 * 86_400_000).toISOString(),
    createdBy: { name: 'Budi Edit' },
    ...ubah,
  }) as Offer

function renderInbox(data: Offer[]) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <OfferInbox data={data} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('OfferInbox', () => {
  beforeEach(() => {
    terima.mockReset()
    navigate.mockReset()
  })

  it('tombol Terima bisa ditekan, bukan tombol mati', () => {
    renderInbox([penawaran()])
    const tombol = screen.getByRole('button', { name: /Terima penawaran/i })
    expect(tombol).toBeEnabled()
  })

  it('menekan Terima memanggil API lalu membuka order yang terbentuk', async () => {
    terima.mockResolvedValue({ orderCode: 'Z9Y8' })
    renderInbox([penawaran()])

    await userEvent.click(screen.getByRole('button', { name: /Terima penawaran/i }))

    expect(terima).toHaveBeenCalledWith('OF-1')
    expect(navigate).toHaveBeenCalledWith('/order/Z9Y8')
  })

  it('penawaran kedaluwarsa tidak bisa diterima', () => {
    renderInbox([
      penawaran({ expiresAt: new Date(Date.now() - 86_400_000).toISOString() }),
    ])
    expect(screen.getByRole('button', { name: /Terima penawaran/i })).toBeDisabled()
  })

  it('galat dari server ditampilkan, bukan ditelan', async () => {
    terima.mockRejectedValue(new Error('Editor belum terverifikasi.'))
    renderInbox([penawaran()])

    await userEvent.click(screen.getByRole('button', { name: /Terima penawaran/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Editor belum terverifikasi.')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('tanpa penawaran menampilkan keadaan kosong, bukan daftar palsu', () => {
    renderInbox([])
    expect(screen.getByText(/Tidak ada penawaran menunggu jawaban/i)).toBeInTheDocument()
  })
})
