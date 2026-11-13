const rupiah = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

/** 850000 -> "Rp 850.000" */
export function formatRupiah(nilai: number): string {
  return `Rp ${rupiah.format(nilai)}`
}

/** ISO -> "13 November 2026" */
export function formatTanggal(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** ISO -> "3 hari lalu" | "hari ini" | "2 hari lagi" */
export function formatRelatif(iso: string): string {
  const selisihMs = Date.now() - new Date(iso).getTime()
  const hari = Math.round(selisihMs / 86_400_000)

  if (hari === 0) return 'hari ini'
  if (hari > 0) return `${hari} hari lalu`
  return `${Math.abs(hari)} hari lagi`
}
