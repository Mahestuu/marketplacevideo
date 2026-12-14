import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

/*
 * Tombol Google tampil dengan tanda "Segera" selama OAuth belum dikonfigurasi.
 *
 * Operator memilih menampilkannya sekarang supaya opsi ini terlihat sejak awal;
 * fiturnya menyusul. Tes ini mengunci tiga hal sekaligus: tombolnya ADA,
 * bertanda "Segera", dan TIDAK bisa ditekan — supaya tidak pernah jadi tombol
 * hidup yang ujungnya buntu.
 */

vi.mock('@/config/app', () => ({ googleEnabled: false }))

const { GoogleButton } = await import('../GoogleButton')

describe('GoogleButton saat OAuth belum dikonfigurasi', () => {
  it('tetap merender tombol Masuk dengan Google', () => {
    render(<GoogleButton />)
    expect(screen.getByRole('button', { name: /Masuk dengan Google/ })).toBeInTheDocument()
  })

  it('memberi tanda "Segera"', () => {
    render(<GoogleButton />)
    expect(screen.getByText(/^Segera$/i)).toBeInTheDocument()
  })

  it('tidak bisa ditekan selama fiturnya belum ada', () => {
    render(<GoogleButton />)
    expect(screen.getByRole('button', { name: /Masuk dengan Google/ })).toBeDisabled()
  })

  it('menjelaskan alasannya lewat tooltip', () => {
    render(<GoogleButton />)
    expect(screen.getByRole('button', { name: /Masuk dengan Google/ })).toHaveAttribute(
      'title',
      'Segera hadir',
    )
  })
})
