import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '../StatusBadge'

describe('StatusBadge', () => {
  it('menerjemahkan status order ke label Indonesia', () => {
    render(<StatusBadge kind="order" value="menunggu_tinjauan" />)
    expect(screen.getByText('Menunggu tinjauan')).toBeInTheDocument()
  })

  it('jatuh ke label netral untuk status tak dikenal', () => {
    render(<StatusBadge kind="order" value="entah_apa" />)
    expect(screen.getByText('entah_apa')).toBeInTheDocument()
    expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', 'netral')
  })

  it('memberi tone uang pada status menunggu tinjauan', () => {
    render(<StatusBadge kind="order" value="menunggu_tinjauan" />)
    expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', 'uang')
  })

  it('memberi tone sukses pada status selesai', () => {
    render(<StatusBadge kind="order" value="selesai" />)
    expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', 'sukses')
  })

  it('memberi tone hati pada status revisi', () => {
    render(<StatusBadge kind="order" value="revisi" />)
    expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', 'hati')
  })

  it('menerjemahkan status penawaran', () => {
    render(<StatusBadge kind="penawaran" value="digantikan" />)
    expect(screen.getByText('Digantikan')).toBeInTheDocument()
  })
})
