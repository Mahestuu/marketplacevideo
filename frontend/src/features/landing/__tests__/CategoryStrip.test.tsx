import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CategoryStrip } from '../CategoryStrip'

const renderStrip = () =>
  render(
    <MemoryRouter>
      <CategoryStrip />
    </MemoryRouter>,
  )

describe('CategoryStrip', () => {
  it('hanya menampilkan kategori induk di tingkat pertama', () => {
    renderStrip()
    expect(screen.getAllByTestId('kategori-induk')).toHaveLength(5)
  })

  it('setiap kategori induk menaut ke halaman kategori', () => {
    renderStrip()
    for (const el of screen.getAllByTestId('kategori-induk')) {
      expect(el.getAttribute('href')).toMatch(/^\/kategori\//)
    }
  })
})
