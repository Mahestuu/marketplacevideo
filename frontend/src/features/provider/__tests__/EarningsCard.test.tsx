import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EarningsCard } from '../EarningsCard'

describe('EarningsCard', () => {
  it('menjumlah hanya pembayaran terkonfirmasi pada order yang tidak batal', () => {
    const data = [
      { id: 'o1', status: 'selesai', amountPaid: 500000 },
      { id: 'o2', status: 'dikerjakan', amountPaid: 250000 },
      { id: 'o3', status: 'dibatalkan', amountPaid: 300000 },
      { id: 'o4', status: 'menunggu_pembayaran', amountPaid: 0 },
    ] as const
    render(<EarningsCard data={[...data]} />)
    expect(screen.getByText('Rp 750.000')).toBeInTheDocument()
  })

  it('menampilkan kalimat, bukan Rp 0, saat belum ada pendapatan', () => {
    render(<EarningsCard data={[]} />)
    expect(screen.getByText('Belum ada pendapatan tercatat')).toBeInTheDocument()
  })
})
