import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EmptyState } from '../EmptyState'

describe('EmptyState', () => {
  it('menampilkan judul dan keterangan', () => {
    render(
      <EmptyState
        judul="Belum ada order"
        keterangan="Order pertama Anda akan muncul di sini."
      />,
    )
    expect(screen.getByText('Belum ada order')).toBeInTheDocument()
    expect(
      screen.getByText('Order pertama Anda akan muncul di sini.'),
    ).toBeInTheDocument()
  })

  it('tidak merender wadah aksi bila tidak diberi aksi', () => {
    render(<EmptyState judul="Kosong" keterangan="-" />)
    expect(screen.queryByTestId('empty-aksi')).toBeNull()
  })

  it('merender wadah aksi bila diberi aksi', () => {
    render(
      <EmptyState judul="Kosong" keterangan="-" aksi={<button>Cari</button>} />,
    )
    expect(screen.getByTestId('empty-aksi')).toBeInTheDocument()
  })
})
