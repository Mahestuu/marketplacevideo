import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from '@/components/layout/Sidebar'
import type { Role } from '@/types'

const renderSidebar = (peran: Role, statusVerifikasi?: string | null, punyaProfilJasa = true) =>
  render(
    <MemoryRouter>
      <Sidebar
        peran={peran}
        statusVerifikasi={statusVerifikasi}
        punyaProfilJasa={punyaProfilJasa}
      />
    </MemoryRouter>,
  )

/** Ambil wadah satu kelompok menu berdasarkan judulnya, supaya "Ringkasan" tidak ambigu. */
const kelompok = (judul: string) => {
  const nav = screen.getByRole('navigation', { name: 'Menu dasbor' })
  const el = within(nav).getAllByText(judul, { selector: 'p' })[0]
  return el.parentElement as HTMLElement
}

describe('Sidebar', () => {
  it('admin tidak melihat menu Pengaturan', () => {
    renderSidebar('admin')
    expect(screen.queryByRole('link', { name: 'Pengaturan' })).toBeNull()
  })

  it('super_admin melihat menu Pengaturan', () => {
    renderSidebar('super_admin')
    expect(screen.getByRole('link', { name: 'Pengaturan' })).toBeInTheDocument()
  })

  it('admin melihat menu dasar di kelompoknya sendiri', () => {
    for (const peran of ['admin', 'super_admin'] as const) {
      const { unmount } = renderSidebar(peran)
      const wadah = kelompok(peran === 'super_admin' ? 'Super admin' : 'Admin')
      for (const label of ['Ringkasan', 'Verifikasi', 'Sengketa', 'Kategori', 'Pengguna']) {
        expect(within(wadah).getByRole('link', { name: label })).toBeInTheDocument()
      }
      unmount()
    }
  })

  it('pengguna biasa tidak melihat kelompok admin sama sekali', () => {
    renderSidebar('user')
    expect(screen.queryByRole('link', { name: 'Sengketa' })).toBeNull()
    expect(screen.getByRole('link', { name: /Layanan saya/ })).toBeInTheDocument()
  })

  it('pelanggan tanpa profil jasa tidak melihat satu pun pintu jadi editor', () => {
    renderSidebar('user', null, false)
    // Niat akun dicatat saat mendaftar. Dasbor pelanggan tidak menawarkan
    // jalan menjadi editor — bukan sekadar menyembunyikan menu jasa.
    expect(screen.queryByRole('link', { name: /Layanan saya/ })).toBeNull()
    expect(screen.queryByRole('link', { name: /Portofolio/ })).toBeNull()
    expect(screen.queryByRole('link', { name: /Buka jasa/ })).toBeNull()
    expect(screen.queryByText(/Untuk pembuat jasa/)).toBeNull()
    expect(screen.getByRole('link', { name: /Percakapan/ })).toBeInTheDocument()
  })

  it('lencana Perlu muncul saat verifikasi belum disetujui', () => {
    renderSidebar('user', 'menunggu')
    expect(screen.getByText('Perlu')).toBeInTheDocument()
  })

  it('lencana Perlu hilang saat verifikasi disetujui', () => {
    renderSidebar('user', 'disetujui')
    expect(screen.queryByText('Perlu')).toBeNull()
  })
})
