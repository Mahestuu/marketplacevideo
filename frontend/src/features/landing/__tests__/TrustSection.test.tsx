import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TrustSection } from '../TrustSection'

describe('TrustSection', () => {
  it('membandingkan cara lama dengan cara di sini', () => {
    render(<TrustSection />)
    expect(screen.getByText('Cara lama')).toBeInTheDocument()
    expect(screen.getByText('Di sini')).toBeInTheDocument()
  })

  it('mengakui uang tidak ditahan platform', () => {
    render(<TrustSection />)
    expect(screen.getByText(/tidak menahan uang/i)).toBeInTheDocument()
  })
})
