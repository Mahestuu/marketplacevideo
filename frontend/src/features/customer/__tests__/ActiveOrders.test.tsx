import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { orderBerjalan } from '@/test/fixtures'
import { ActiveOrders } from '../ActiveOrders'

describe('ActiveOrders', () => {
  it('tidak menampilkan order yang sudah selesai atau batal', () => {
    renderTertutup(<ActiveOrders data={orderBerjalan} />)
    expect(screen.queryByText('Selesai')).toBeNull()
    expect(screen.queryByText('Dibatalkan')).toBeNull()
    expect(screen.getByText('A7K2')).toBeInTheDocument()
  })

  it('menampilkan keadaan kosong untuk customer baru', () => {
    renderTertutup(<ActiveOrders data={[]} />)
    expect(screen.getByText('Belum ada order yang berjalan')).toBeInTheDocument()
  })

  it('menautkan tiap baris ke halaman order lewat kode', () => {
    renderTertutup(<ActiveOrders data={orderBerjalan} />)
    const tautan = screen.getAllByRole('link', { name: /Buka/ })
    expect(tautan.length).toBeGreaterThan(0)
    for (const a of tautan) {
      expect(a.getAttribute('href')).toMatch(/^\/order\/[A-Z0-9]+$/)
    }
  })

  it('memakai sisi penyedia saat diminta', () => {
    renderTertutup(<ActiveOrders data={orderBerjalan} sisi="penyedia" />)
    expect(screen.getByText(/Rani Kusuma/)).toBeInTheDocument()
  })
})
