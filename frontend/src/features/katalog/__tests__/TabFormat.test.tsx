import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TabFormat } from '../TabFormat'

it('merender tab yang tersedia saja', () => {
  render(<TabFormat nilai="semua" onUbah={() => {}} tersedia={['short', 'long']} />)
  expect(screen.getByRole('tab', { name: /semua/i })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: /short/i })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: /long/i })).toBeInTheDocument()
})

it('menyembunyikan tab format yang tidak punya isi', () => {
  render(<TabFormat nilai="semua" onUbah={() => {}} tersedia={['short']} />)
  expect(screen.queryByRole('tab', { name: /long/i })).toBeNull()
})

it('menandai tab aktif dengan aria-selected', () => {
  render(<TabFormat nilai="short" onUbah={() => {}} tersedia={['short', 'long']} />)
  expect(screen.getByRole('tab', { name: /short/i })).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('tab', { name: /semua/i })).toHaveAttribute('aria-selected', 'false')
})

it('memanggil onUbah saat tab ditekan', async () => {
  const ubah = vi.fn()
  render(<TabFormat nilai="semua" onUbah={ubah} tersedia={['short', 'long']} />)
  await userEvent.click(screen.getByRole('tab', { name: /long/i }))
  expect(ubah).toHaveBeenCalledWith('long')
})

it('tanpa format tersedia hanya tab Semua yang tampil', () => {
  render(<TabFormat nilai="semua" onUbah={() => {}} tersedia={[]} />)
  expect(screen.getAllByRole('tab')).toHaveLength(1)
})
