import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from '@/components/layout/Sidebar'
import type { Role } from '@/types'

const renderSidebar = (
  peran: Role,
  statusVerifikasi?: string | null,
  punyaProfilJasa = true,
  tipeAkun?: 'customer' | 'provider',
) =>
  render(
    <MemoryRouter>
      <Sidebar
        peran={peran}
        statusVerifikasi={statusVerifikasi}
        punyaProfilJasa={punyaProfilJasa}
        tipeAkun={tipeAkun}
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

  it('staf tidak melihat kelompok pelanggan maupun pembuat jasa', () => {
    // Akun admin dicatat `account_type=customer` dan tanpa profil jasa, jadi
    // tanpa gerbang khusus sidebar-nya ikut menampilkan "Sebagai pelanggan".
    for (const peran of ['admin', 'super_admin'] as const) {
      const { unmount } = renderSidebar(peran, null, false, 'customer')
      expect(screen.queryByText('Sebagai pelanggan')).toBeNull()
      expect(screen.queryByText('Sebagai pembuat jasa')).toBeNull()
      expect(screen.queryByRole('link', { name: /^Percakapan$/ })).toBeNull()
      expect(screen.getByText((isi) => isi.startsWith('Akun staf'))).toBeInTheDocument()
      unmount()
    }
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

  it('sidebar pelanggan dan pembuat jasa berbeda isinya', () => {
    const { unmount } = renderSidebar('user', null, false, 'customer')
    expect(screen.getByRole('link', { name: /Ringkasan/ })).toHaveAttribute('href', '/dashboard')
    expect(screen.getByRole('link', { name: /Percakapan/ })).toBeInTheDocument()
    // Pelanggan tidak melihat satu pun menu jual.
    for (const label of [/Layanan saya/, /Portofolio/, /Verifikasi/]) {
      expect(screen.queryByRole('link', { name: label })).toBeNull()
    }
    unmount()

    renderSidebar('user', 'disetujui', true, 'provider')
    expect(screen.getByRole('link', { name: /Ringkasan/ })).toHaveAttribute(
      'href',
      '/penyedia/dashboard',
    )
    for (const label of [/Layanan saya/, /Portofolio/, /Verifikasi/]) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
    // Percakapan ada di kedua menu, tapi tujuannya tetap sama — editor
    // menerima penawaran lewat thread yang sama dengan pelanggan.
    expect(screen.getByRole('link', { name: /Percakapan/ })).toBeInTheDocument()
  })

  it('hanya satu kelompok menu yang dirender, bukan dua sekaligus', () => {
    renderSidebar('user', 'disetujui', true, 'provider')
    expect(screen.queryByText('Sebagai pelanggan')).toBeNull()
    expect(screen.getByText('Sebagai pembuat jasa')).toBeInTheDocument()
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
