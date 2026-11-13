import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Hero } from '../Hero'

const renderHero = () =>
  render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  )

describe('Hero', () => {
  it('menyatakan janji utama dalam satu kalimat', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Temukan pembuat short video yang bisa dipercaya',
    )
  })

  it('menawarkan dua jalan keluar: cari jasa dan tawarkan jasa', () => {
    renderHero()
    expect(screen.getByRole('link', { name: 'Cari pembuat video' })).toHaveAttribute(
      'href',
      '/kategori',
    )
    expect(screen.getByRole('link', { name: 'Tawarkan jasa Anda' })).toHaveAttribute(
      'href',
      '/daftar?peran=penyedia',
    )
  })

  it('menyebut tiga angka kepercayaan', () => {
    renderHero()
    expect(screen.getAllByTestId('hero-stat')).toHaveLength(3)
  })
})
