import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { KartuEditor } from '../KartuEditor'
import type { EditorKartu as T } from '@/types/katalog'

const dasar: T = {
  id: 4,
  username: 'budi-santoso',
  displayName: 'Budi Santoso',
  city: 'Surabaya',
  skills: ['CapCut'],
  coverUrl: null,
  avatarUrl: null,
  ratingAvg: 0,
  reviewCount: 0,
  ordersDone: 0,
  disputesLost: 0,
  terverifikasi: false,
  baru: true,
  hargaMulai: null,
}

const bungkus = (e: T) =>
  render(
    <MemoryRouter>
      <KartuEditor editor={e} />
    </MemoryRouter>,
  )

it('menampilkan nama dan tautan profil', () => {
  bungkus(dasar)
  expect(screen.getByRole('link')).toHaveAttribute('href', '/penyedia/budi-santoso')
  expect(screen.getByText('Budi Santoso')).toBeInTheDocument()
})

it('editor baru tidak menampilkan rating nol', () => {
  bungkus(dasar)
  expect(screen.queryByText(/★ 0/)).toBeNull()
  expect(screen.getByText('Baru')).toBeInTheDocument()
})

it('menampilkan rating saat sudah ada ulasan', () => {
  bungkus({ ...dasar, baru: false, ratingAvg: 4.8, reviewCount: 37 })
  expect(screen.getByText(/4\.8/)).toBeInTheDocument()
  expect(screen.queryByText('Baru')).toBeNull()
})

it('tanpa foto memakai sampul abu-abu, bukan gambar rusak', () => {
  bungkus(dasar)
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByTestId('sampul-kosong')).toBeInTheDocument()
})

it('dengan foto menampilkan gambar', () => {
  bungkus({ ...dasar, coverUrl: '/sampul/1/a.jpg' })
  expect(screen.getByRole('img')).toBeInTheDocument()
  expect(screen.queryByTestId('sampul-kosong')).toBeNull()
})

it('menampilkan harga mulai bila ada', () => {
  bungkus({ ...dasar, hargaMulai: 150000 })
  expect(screen.getByText(/Rp150\.000/)).toBeInTheDocument()
})

it('menyembunyikan harga bila kosong', () => {
  bungkus(dasar)
  expect(screen.queryByText(/mulai Rp/)).toBeNull()
})

it('menampilkan kota dan jumlah order selesai', () => {
  bungkus({ ...dasar, ordersDone: 34 })
  expect(screen.getByText(/Surabaya/)).toBeInTheDocument()
  expect(screen.getByText(/34/)).toBeInTheDocument()
})

it('editor terverifikasi memakai lencana, bukan warna saja', () => {
  bungkus({ ...dasar, terverifikasi: true })
  expect(screen.getByText(/terverifikasi/i)).toBeInTheDocument()
})
