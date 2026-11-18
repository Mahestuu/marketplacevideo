import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { KotakTulis } from '../KotakTulis'

/**
 * Kotak tulis memegang dua janji: Enter mengirim tanpa baris baru, dan
 * Shift+Enter tetap membuat baris baru. Salah satu saja rusak, orang akan
 * mengirim pesan setengah jadi berulang kali sebelum menyadarinya.
 */
describe('KotakTulis', () => {
  it('mengirim dengan Enter', () => {
    const kirim = vi.fn()
    render(<KotakTulis onKirim={kirim} />)

    const kotak = screen.getByLabelText('Tulis pesan')
    fireEvent.change(kotak, { target: { value: 'Halo' } })
    fireEvent.keyDown(kotak, { key: 'Enter', shiftKey: false })

    expect(kirim).toHaveBeenCalledWith('Halo')
  })

  it('tidak mengirim dengan Shift+Enter', () => {
    const kirim = vi.fn()
    render(<KotakTulis onKirim={kirim} />)

    const kotak = screen.getByLabelText('Tulis pesan')
    fireEvent.change(kotak, { target: { value: 'Halo' } })
    fireEvent.keyDown(kotak, { key: 'Enter', shiftKey: true })

    expect(kirim).not.toHaveBeenCalled()
  })

  it('tidak mengirim pesan kosong', () => {
    const kirim = vi.fn()
    render(<KotakTulis onKirim={kirim} />)

    fireEvent.click(screen.getByLabelText('Kirim pesan'))

    expect(kirim).not.toHaveBeenCalled()
  })

  it('mengganti kotak dengan alasan saat terkunci', () => {
    render(<KotakTulis onKirim={vi.fn()} terkunci="Percakapan dibekukan sengketa." />)

    expect(screen.queryByLabelText('Tulis pesan')).not.toBeInTheDocument()
    expect(screen.getByText('Percakapan dibekukan sengketa.')).toBeInTheDocument()
  })
})
