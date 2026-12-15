import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TrustSection } from '../TrustSection'

describe('TrustSection', () => {
  it('membandingkan cara lama dengan cara di sini', () => {
    render(<TrustSection />)
    expect(screen.getByText('Tanpa penawaran')).toBeInTheDocument()
    expect(screen.getByText('Dengan penawaran')).toBeInTheDocument()
  })

  it('mengakui uang tidak ditahan platform', () => {
    render(<TrustSection />)
    expect(screen.getByText(/uangnya tidak lewat kami/i)).toBeInTheDocument()
  })
})
