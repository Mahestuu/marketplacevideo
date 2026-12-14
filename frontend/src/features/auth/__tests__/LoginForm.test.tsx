import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderTertutup } from '@/test/render'
import { PenyediaSesi } from '@/lib/sesi'
import { LoginForm } from '../LoginForm'

// Form memakai useSesi, jadi harus berada di dalam penyedianya.
const renderForm = () => renderTertutup(<PenyediaSesi><LoginForm /></PenyediaSesi>)

describe('LoginForm', () => {
  it('menampilkan kesalahan di bawah kolom email saat kosong', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByText('Email wajib diisi')).toBeInTheDocument()
  })

  it('menolak email yang tidak berbentuk email', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'bukan-email')
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByText('Format email tidak sah')).toBeInTheDocument()
  })

  it('tidak menawarkan Google selama OAuth belum dikonfigurasi', () => {
    renderForm()
    // Tombol mati berlabel "Segera" adalah janji yang tidak bisa ditepati.
    // Selama kredensial kosong, tombolnya tidak ada sama sekali.
    expect(screen.queryByRole('button', { name: /Masuk dengan Google/ })).toBeNull()
    expect(screen.queryByText(/segera/i)).toBeNull()
  })

  it('menyediakan jalan keluar saat kata sandi lupa', () => {
    renderForm()
    expect(screen.getByRole('link', { name: 'Lupa kata sandi?' })).toHaveAttribute(
      'href',
      '/lupa-sandi',
    )
  })

  it('menyembunyikan kata sandi secara bawaan', () => {
    renderForm()
    expect(screen.getByLabelText('Kata sandi')).toHaveAttribute('type', 'password')
  })
})
