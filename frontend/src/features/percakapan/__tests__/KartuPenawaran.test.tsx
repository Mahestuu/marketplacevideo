import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { KartuPenawaran } from '../KartuPenawaran'
import type { Offer } from '@/types/offer'

const dasar: Offer = {
  id: 1,
  code: 'OF-A1B2',
  conversationCode: 'C1',
  brief: null,
  price: 850000,
  currency: 'IDR',
  deliveryDays: 4,
  revisions: 2,
  revisionDays: 1,
  includes: ['5 klip 9:16', 'Subtitle Indonesia'],
  note: null,
  status: 'terkirim',
  expiresAt: '2026-11-25T00:00:00Z',
  createdAt: '2026-11-18T00:00:00Z',
}

/**
 * Penawaran adalah angka yang mengikat. Dua hal yang diuji: tombol hanya
 * hidup untuk customer saat penawaran masih terkirim, dan alasan matinya
 * benar-benar tertulis — bukan tombol mati tanpa keterangan.
 */
describe('KartuPenawaran', () => {
  it('menampilkan harga, durasi, dan cakupan', () => {
    render(<KartuPenawaran penawaran={dasar} bisaTerima={false} />)

    expect(screen.getByText('Rp 850.000')).toBeInTheDocument()
    expect(screen.getByText('4 hari kerja')).toBeInTheDocument()
    expect(screen.getByText('5 klip 9:16')).toBeInTheDocument()
  })

  it('tombol terima memanggil handler', () => {
    const terima = vi.fn()
    render(<KartuPenawaran penawaran={dasar} bisaTerima onTerima={terima} />)

    fireEvent.click(screen.getByRole('button', { name: 'Terima' }))

    expect(terima).toHaveBeenCalled()
  })

  it('tombol mati dan alasan tampil saat tidak berhak menerima', () => {
    render(
      <KartuPenawaran
        penawaran={dasar}
        bisaTerima={false}
        alasanTidakBisa="Hanya pelanggan yang bisa menerima penawaran."
      />,
    )

    expect(screen.getByRole('button', { name: 'Terima' })).toBeDisabled()
    expect(
      screen.getByText('Hanya pelanggan yang bisa menerima penawaran.'),
    ).toBeInTheDocument()
  })

  it('penawaran yang sudah diterima tidak menampilkan tombol', () => {
    render(<KartuPenawaran penawaran={{ ...dasar, status: 'diterima' }} bisaTerima />)

    expect(screen.queryByRole('button', { name: 'Terima' })).not.toBeInTheDocument()
    expect(screen.getByText('Diterima')).toBeInTheDocument()
  })

  it('penawaran tanpa revisi menulisnya terang-terangan', () => {
    render(<KartuPenawaran penawaran={{ ...dasar, revisions: 0 }} bisaTerima={false} />)

    expect(screen.getByText('tanpa revisi')).toBeInTheDocument()
  })
})
