import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HowItWorks } from '../HowItWorks'

describe('HowItWorks', () => {
  it('menampilkan tiga langkah berurutan', () => {
    render(<HowItWorks />)
    expect(screen.getAllByTestId('langkah')).toHaveLength(3)
    expect(screen.getByText('Minta penawaran, lalu setujui')).toBeInTheDocument()
  })
})
