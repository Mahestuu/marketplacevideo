import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OverviewCards } from '../OverviewCards'

describe('OverviewCards', () => {
  it('menampilkan empat angka ringkasan', () => {
    render(<OverviewCards />)
    expect(screen.getAllByTestId('kartu-ringkasan')).toHaveLength(4)
  })

  it('menyebut antrean verifikasi dan sengketa terbuka', () => {
    render(<OverviewCards />)
    expect(screen.getByText('Menunggu verifikasi')).toBeInTheDocument()
    expect(screen.getByText('Sengketa terbuka')).toBeInTheDocument()
  })
})
