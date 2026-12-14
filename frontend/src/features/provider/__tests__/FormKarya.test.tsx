import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormKarya } from '../FormKarya'

const OPSI = [
  { value: '6', label: 'Iklan & Promosi — Iklan TikTok' },
  { value: '7', label: 'Konten Sosial — Reels & Shorts' },
]

const dasar = { opsiKategori: OPSI }

it('menolak kolom wajib kosong', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
  // Judul, tautan, dan kategori kosong — tiga pesan.
  expect(screen.getAllByText(/wajib diisi|wajib dipilih/i).length).toBeGreaterThanOrEqual(3)
})

it('menolak tautan yang bukan url', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'bukan-url')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
  expect(screen.getByText(/harus alamat yang valid/i)).toBeInTheDocument()
})

it('menolak karya tanpa kategori', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'https://youtu.be/abc')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
  expect(screen.getByText(/kategori wajib dipilih/i)).toBeInTheDocument()
})

it('mengirim data yang sah termasuk kategori', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip Podcast')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'https://youtu.be/abc')
  await userEvent.selectOptions(screen.getByLabelText(/format/i), 'long')
  await userEvent.selectOptions(screen.getByLabelText(/kategori/i), '7')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Klip Podcast', format: 'long', categoryId: '7' }),
    expect.anything(),
  )
})

it('menampilkan galat server', () => {
  render(<FormKarya {...dasar} onKirim={vi.fn()} galatServer="Tautan sudah dipakai." />)
  expect(screen.getByRole('alert')).toHaveTextContent('Tautan sudah dipakai.')
})

it('durasi nol ditolak', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'https://youtu.be/abc')
  await userEvent.selectOptions(screen.getByLabelText(/kategori/i), '6')
  await userEvent.type(screen.getByLabelText(/durasi/i), '0')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
})

it('judul lebih 120 karakter ditolak', async () => {
  const kirim = vi.fn()
  render(<FormKarya {...dasar} onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'a'.repeat(121))
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'https://youtu.be/abc')
  await userEvent.selectOptions(screen.getByLabelText(/kategori/i), '6')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
})
