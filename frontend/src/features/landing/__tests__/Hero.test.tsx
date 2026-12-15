import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { layananContoh } from '@/test/fixtures'
import { Hero } from '../Hero'

vi.mock('@/lib/data', () => ({
  useLayanan: () => ({ data: layananContoh, isLoading: false }),
}))

describe('Hero', () => {
  it('menyatakan janji utama dalam satu kalimat', () => {
    renderTertutup(<Hero />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Cari editor video. Lihat dulu hasil kerjanya.',
    )
  })

  it('menawarkan dua jalan keluar: cari jasa dan tawarkan jasa', () => {
    renderTertutup(<Hero />)
    expect(screen.getByRole('link', { name: 'Lihat editor' })).toHaveAttribute(
      'href',
      '/kategori',
    )
    expect(screen.getByRole('link', { name: 'Pasang jasa Anda' })).toHaveAttribute(
      'href',
      '/daftar?peran=penyedia',
    )
  })

  it('menyebut status editor dan alur order', () => {
    renderTertutup(<Hero />)
    expect(screen.getByText('Editor terverifikasi')).toBeInTheDocument()
    expect(screen.getByText('Alur order')).toBeInTheDocument()
  })

  it('mengisi panel penawaran dengan layanan dari API', () => {
    renderTertutup(<Hero />)
    expect(screen.getAllByText(layananContoh[0].title).length).toBeGreaterThan(0)
  })
})
