import { describe, it, expect, beforeEach } from 'vitest'
import { bacaTema, pasangTema } from '../theme'

describe('tema', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('menyimpan pilihan dan memasang kelas dark', () => {
    pasangTema('gelap')
    expect(localStorage.getItem('tema')).toBe('gelap')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('melepas kelas dark saat kembali ke terang', () => {
    pasangTema('gelap')
    pasangTema('terang')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('membaca terang sebagai bawaan bila belum ada simpanan', () => {
    expect(bacaTema()).toBe('terang')
  })
})
