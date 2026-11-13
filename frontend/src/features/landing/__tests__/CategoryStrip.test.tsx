import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { kategoriInduk } from '@/test/fixtures'
import { CategoryStrip } from '../CategoryStrip'

vi.mock('@/lib/data', () => ({
  useKategori: () => ({ data: kategoriInduk, isLoading: false }),
}))

describe('CategoryStrip', () => {
  it('hanya menampilkan kategori induk di tingkat pertama', () => {
    renderTertutup(<CategoryStrip />)
    expect(screen.getAllByTestId('kategori-induk')).toHaveLength(kategoriInduk.length)
  })

  it('setiap kategori induk menaut ke halaman kategori', () => {
    renderTertutup(<CategoryStrip />)
    for (const el of screen.getAllByTestId('kategori-induk')) {
      expect(el.getAttribute('href')).toMatch(/^\/kategori\//)
    }
  })

  it('menghitung sub dan jasa dari anak kategori', () => {
    renderTertutup(<CategoryStrip />)
    expect(screen.getByText('2 sub · 3 jasa')).toBeInTheDocument()
  })
})
