import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderTertutup } from '@/test/render'
import { antreanVerifikasi } from '@/test/fixtures'
import { VerificationQueue } from '../VerificationQueue'

describe('VerificationQueue', () => {
  it('menampilkan satu baris per pengajuan yang dikirim', () => {
    renderTertutup(<VerificationQueue data={antreanVerifikasi} />)
    expect(screen.getAllByTestId('baris-verifikasi')).toHaveLength(antreanVerifikasi.length)
    expect(screen.getByText('Ayu Lestari')).toBeInTheDocument()
  })

  it('menghormati batas baris', () => {
    renderTertutup(<VerificationQueue data={antreanVerifikasi} batas={0} />)
    expect(screen.queryAllByTestId('baris-verifikasi')).toHaveLength(0)
  })

  it('menampilkan keadaan kosong saat tidak ada pengajuan', () => {
    renderTertutup(<VerificationQueue data={[]} />)
    expect(screen.getByText('Tidak ada pengajuan menunggu')).toBeInTheDocument()
  })
})
