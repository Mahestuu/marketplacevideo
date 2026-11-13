import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ActiveOrders } from '../ActiveOrders'

const render_ = (data?: Parameters<typeof ActiveOrders>[0]['data']) =>
  render(
    <MemoryRouter>
      <ActiveOrders data={data} />
    </MemoryRouter>,
  )

describe('ActiveOrders', () => {
  it('tidak menampilkan order yang sudah selesai atau batal', () => {
    render_()
    expect(screen.queryByText('Selesai')).toBeNull()
    expect(screen.queryByText('Dibatalkan')).toBeNull()
  })

  it('menampilkan keadaan kosong untuk customer baru', () => {
    render_([])
    expect(screen.getByText('Belum ada order berjalan')).toBeInTheDocument()
  })

  it('menautkan tiap baris ke halaman order lewat kode', () => {
    render_()
    const tautan = screen.getAllByRole('link', { name: /Buka/ })
    expect(tautan.length).toBeGreaterThan(0)
    for (const a of tautan) {
      expect(a.getAttribute('href')).toMatch(/^\/order\/[A-Z0-9]+$/)
    }
  })
})
