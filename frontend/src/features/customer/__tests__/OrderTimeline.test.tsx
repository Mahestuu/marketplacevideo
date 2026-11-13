import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OrderTimeline } from '../OrderTimeline'

describe('OrderTimeline', () => {
  it('menandai tindakan sistem tanpa pelaku', () => {
    render(
      <OrderTimeline
        events={[
          {
            id: 'e1',
            orderId: 'o1',
            fromStatus: null,
            toStatus: 'menunggu_pembayaran',
            actorId: null,
            note: 'Order dibuat',
            createdAt: '2026-11-10T09:00:00+07:00',
          },
        ]}
      />,
    )
    expect(screen.getByText('Sistem')).toBeInTheDocument()
  })

  it('merender keadaan kosong bila tidak ada peristiwa', () => {
    render(<OrderTimeline events={[]} />)
    expect(screen.getByText('Belum ada riwayat')).toBeInTheDocument()
  })

  it('mengurutkan peristiwa naik berdasarkan waktu', () => {
    render(
      <OrderTimeline
        events={[
          {
            id: 'e2',
            orderId: 'o1',
            fromStatus: 'menunggu_pembayaran',
            toStatus: 'dikerjakan',
            actorId: null,
            note: 'Pembayaran dikonfirmasi',
            createdAt: '2026-11-11T09:00:00+07:00',
          },
          {
            id: 'e1',
            orderId: 'o1',
            fromStatus: null,
            toStatus: 'menunggu_pembayaran',
            actorId: null,
            note: 'Order dibuat',
            createdAt: '2026-11-10T09:00:00+07:00',
          },
        ]}
      />,
    )
    const catatan = screen.getAllByTestId('catatan-peristiwa').map((n) => n.textContent)
    expect(catatan[0]).toContain('Order dibuat')
    expect(catatan[1]).toContain('Pembayaran dikonfirmasi')
  })
})
