import { describe, it, expect } from 'vitest'
import { mockOrders, mockServices, mockCategories, currentUser } from '../index'

describe('data contoh', () => {
  it('menyediakan minimal 6 order dengan status sah', () => {
    expect(mockOrders.length).toBeGreaterThanOrEqual(6)
    const sah = [
      'menunggu_pembayaran',
      'menunggu_konfirmasi',
      'dikerjakan',
      'menunggu_tinjauan',
      'revisi',
      'selesai',
      'dibatalkan',
    ]
    for (const o of mockOrders) expect(sah).toContain(o.status)
  })

  it('setiap layanan menunjuk kategori yang ada', () => {
    const ids = new Set(mockCategories.map((c) => c.id))
    for (const s of mockServices) expect(ids.has(s.categoryId)).toBe(true)
  })

  it('kategori punya dua tingkat', () => {
    expect(mockCategories.some((c) => c.parentId === null)).toBe(true)
    expect(mockCategories.some((c) => c.parentId !== null)).toBe(true)
  })

  it('currentUser adalah customer tanpa profil penyedia', () => {
    expect(currentUser.role).toBe('user')
    expect(currentUser.providerProfile).toBeNull()
  })
})
