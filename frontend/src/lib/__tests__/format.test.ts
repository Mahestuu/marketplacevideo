import { describe, it, expect } from 'vitest'
import { formatRupiah, formatTanggal, formatRelatif } from '../format'

describe('formatRupiah', () => {
  it('memakai titik ribuan dan awalan Rp', () => {
    expect(formatRupiah(850000)).toBe('Rp 850.000')
  })
  it('menampilkan nol sebagai Rp 0', () => {
    expect(formatRupiah(0)).toBe('Rp 0')
  })
})

describe('formatTanggal', () => {
  it('memakai nama bulan Indonesia', () => {
    expect(formatTanggal('2026-11-13T09:00:00+07:00')).toContain('November')
  })
})

describe('formatRelatif', () => {
  it('menyebut hari yang lalu untuk 3 hari sebelumnya', () => {
    const tigaHariLalu = new Date(Date.now() - 3 * 86400000).toISOString()
    expect(formatRelatif(tigaHariLalu)).toBe('3 hari lalu')
  })
})
