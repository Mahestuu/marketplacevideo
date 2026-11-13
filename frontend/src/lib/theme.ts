export type Tema = 'terang' | 'gelap'

const KUNCI = 'tema'

/** Bawaan terang bila belum ada simpanan. */
export function bacaTema(): Tema {
  try {
    return localStorage.getItem(KUNCI) === 'gelap' ? 'gelap' : 'terang'
  } catch {
    return 'terang'
  }
}

/** Terapkan tema ke <html> dan simpan pilihan. */
export function pasangTema(tema: Tema): void {
  const akar = document.documentElement
  if (tema === 'gelap') {
    akar.classList.add('dark')
  } else {
    akar.classList.remove('dark')
  }

  try {
    localStorage.setItem(KUNCI, tema)
  } catch {
    // localStorage bisa diblokir (mode privat). Tema tetap berlaku untuk sesi ini.
  }
}

/** Tema yang dipakai saat halaman pertama dimuat, sebelum React menyala. */
export function temaAwal(): Tema {
  try {
    const tersimpan = localStorage.getItem(KUNCI)
    if (tersimpan === 'gelap' || tersimpan === 'terang') return tersimpan
  } catch {
    /* jatuh ke preferensi sistem */
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'gelap'
    : 'terang'
}
