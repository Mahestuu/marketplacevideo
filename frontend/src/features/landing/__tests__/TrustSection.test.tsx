import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TrustSection } from '../TrustSection'

describe('TrustSection', () => {
  it('membandingkan cara lama dengan cara di sini', () => {
    render(<TrustSection />)
    expect(screen.getByText('Sering terjadi')).toBeInTheDocument()
    expect(screen.getByText('Di EVICOMP')).toBeInTheDocument()
  })

  it('menyebut apa yang disimpan platform', () => {
    render(<TrustSection />)
    expect(screen.getByText(/catatan penawaran, riwayat status/i)).toBeInTheDocument()
  })
})
