import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from '@/components/layout/Sidebar'

const renderSidebar = (peran: 'admin' | 'super_admin') =>
  render(
    <MemoryRouter>
      <Sidebar peran={peran} />
    </MemoryRouter>,
  )

describe('Sidebar', () => {
  it('admin tidak melihat menu Pengaturan', () => {
    renderSidebar('admin')
    expect(screen.queryByRole('link', { name: 'Pengaturan' })).toBeNull()
  })

  it('super_admin melihat menu Pengaturan', () => {
    renderSidebar('super_admin')
    expect(screen.getByRole('link', { name: 'Pengaturan' })).toBeInTheDocument()
  })

  it('kedua peran melihat menu dasar yang sama', () => {
    for (const peran of ['admin', 'super_admin'] as const) {
      const { unmount } = renderSidebar(peran)
      for (const label of ['Ringkasan', 'Verifikasi', 'Sengketa', 'Kategori', 'Pengguna']) {
        expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
      }
      unmount()
    }
  })
})
