import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

/*
 * Tombol Google adalah satu-satunya sisa janji visual di aplikasi: ia tampil
 * dengan label "Segera" padahal OAuth-nya belum pernah dikonfigurasi. Tes ini
 * mengunci aturan penggantinya — tidak ada tombol, tidak ada pemisah "atau",
 * tidak ada label janji, selama kredensial belum diisi.
 */

vi.mock('@/config/app', () => ({ googleEnabled: false }))

const { GoogleButton } = await import('../GoogleButton')

describe('GoogleButton saat OAuth belum dikonfigurasi', () => {
  it('tidak merender apa pun', () => {
    const { container } = render(<GoogleButton />)
    expect(container).toBeEmptyDOMElement()
  })

  it('tidak menampilkan label "Segera"', () => {
    render(<GoogleButton />)
    expect(screen.queryByText(/segera/i)).toBeNull()
  })

  it('tidak menampilkan tombol yang tidak bisa ditekan', () => {
    render(<GoogleButton />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
