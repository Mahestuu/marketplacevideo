import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { OverviewCards } from '../OverviewCards'

const ringkasan = {
  pendingVerifications: 3,
  openDisputes: 2,
  totalUsers: 10,
  activeOrders: 5,
  lateOrders: 1,
}

vi.mock('@/lib/data', () => ({
  useRingkasanAdmin: () => ({ data: ringkasan, isLoading: false, isError: false }),
}))

describe('OverviewCards', () => {
  it('menampilkan empat angka ringkasan', () => {
    renderTertutup(<OverviewCards />)
    expect(screen.getAllByTestId('kartu-ringkasan')).toHaveLength(4)
  })

  it('menyebut antrean verifikasi dan sengketa terbuka', () => {
    renderTertutup(<OverviewCards />)
    expect(screen.getByText('Menunggu verifikasi')).toBeInTheDocument()
    expect(screen.getByText('Sengketa terbuka')).toBeInTheDocument()
  })

  it('menampilkan angka dari server, bukan tebakan', () => {
    renderTertutup(<OverviewCards />)
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })
})
