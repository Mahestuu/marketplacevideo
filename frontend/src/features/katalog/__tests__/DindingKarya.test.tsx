import { render, screen } from '@testing-library/react'
import { DindingKarya } from '../DindingKarya'
import type { Karya } from '@/types/katalog'

const karya: Karya[] = [
  {
    id: 1,
    title: 'Klip Podcast',
    videoUrl: 'https://a.b',
    coverUrl: '/x.jpg',
    format: 'long',
    durationSeconds: 480,
    description: null,
    sort: 1,
  },
  {
    id: 2,
    title: 'Iklan TikTok',
    videoUrl: 'https://a.b',
    coverUrl: null,
    format: 'short',
    durationSeconds: 30,
    description: null,
    sort: 2,
  },
]

it('menampilkan judul setiap karya', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getByText('Klip Podcast')).toBeInTheDocument()
  expect(screen.getByText('Iklan TikTok')).toBeInTheDocument()
})

it('menampilkan durasi dalam bentuk menit bila lebih dari 60 detik', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getByText('8:00')).toBeInTheDocument()
  expect(screen.getByText('0:30')).toBeInTheDocument()
})

it('karya tanpa sampul tetap punya kotak', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getAllByTestId('karya-tanpa-sampul')).toHaveLength(1)
})

it('tautan membuka tab baru', () => {
  render(<DindingKarya karya={karya} />)
  const tautan = screen.getAllByRole('link')[0]
  expect(tautan).toHaveAttribute('target', '_blank')
  expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
})

it('keadaan kosong punya pesan', () => {
  render(<DindingKarya karya={[]} />)
  expect(screen.getByText(/belum mengunggah karya/i)).toBeInTheDocument()
})

it('durasi kosong tidak menampilkan angka', () => {
  render(<DindingKarya karya={[{ ...karya[0], durationSeconds: null }]} />)
  expect(screen.queryByText('8:00')).toBeNull()
})
