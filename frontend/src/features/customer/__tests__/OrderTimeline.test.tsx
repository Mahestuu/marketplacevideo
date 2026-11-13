import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { OrderTimeline } from '../OrderTimeline'

const peristiwa = (id: number, note: string, createdAt: string, actorName: string | null = null) => ({
  id,
  fromStatus: null,
  toStatus: 'menunggu_pembayaran' as const,
  note,
  actorName,
  createdAt,
})

describe('OrderTimeline', () => {
  it('menandai tindakan sistem tanpa pelaku', () => {
    renderTertutup(
      <OrderTimeline events={[peristiwa(1, 'Order dibuat', '2026-11-10T09:00:00+07:00')]} />,
    )
    expect(screen.getByText('Sistem')).toBeInTheDocument()
  })

  it('menyebut nama pelaku bila peristiwa punya pelaku', () => {
    renderTertutup(
      <OrderTimeline
        events={[peristiwa(1, 'Pembayaran dikonfirmasi', '2026-11-10T09:00:00+07:00', 'Yoga Pratama')]}
      />,
    )
    expect(screen.getByText(/Yoga Pratama/)).toBeInTheDocument()
  })

  it('merender keadaan kosong bila tidak ada peristiwa', () => {
    renderTertutup(<OrderTimeline events={[]} />)
    expect(screen.getByText('Belum ada riwayat')).toBeInTheDocument()
  })

  it('mengurutkan peristiwa naik berdasarkan waktu', () => {
    renderTertutup(
      <OrderTimeline
        events={[
          peristiwa(2, 'Pembayaran dikonfirmasi', '2026-11-11T09:00:00+07:00'),
          peristiwa(1, 'Order dibuat', '2026-11-10T09:00:00+07:00'),
        ]}
      />,
    )
    const catatan = screen.getAllByTestId('catatan-peristiwa').map((n) => n.textContent)
    expect(catatan[0]).toContain('Order dibuat')
    expect(catatan[1]).toContain('Pembayaran dikonfirmasi')
  })
})
