import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VerificationQueue } from '../VerificationQueue'

describe('VerificationQueue', () => {
  it('hanya menampilkan pengajuan berstatus menunggu', () => {
    render(<VerificationQueue />)
    expect(screen.getAllByTestId('baris-verifikasi').length).toBeGreaterThan(0)
    expect(screen.queryByText('disetujui')).toBeNull()
  })

  it('menampilkan keadaan kosong saat tidak ada pengajuan', () => {
    render(<VerificationQueue data={[]} />)
    expect(screen.getByText('Tidak ada pengajuan menunggu')).toBeInTheDocument()
  })
})
