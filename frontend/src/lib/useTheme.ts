import { useCallback, useEffect, useState } from 'react'
import { bacaTema, pasangTema, temaAwal, type Tema } from '@/lib/theme'

/**
 * State tema untuk React. Membaca nilai yang sudah dipasang skrip di
 * index.html supaya tidak ada kedipan saat hidrasi.
 */
export function useTheme() {
  const [tema, setTema] = useState<Tema>(() =>
    typeof document === 'undefined'
      ? 'terang'
      : document.documentElement.classList.contains('dark')
        ? 'gelap'
        : bacaTema(),
  )

  // Sinkronkan bila tema diubah di tab lain.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'tema') return
      const baru = e.newValue === 'gelap' ? 'gelap' : 'terang'
      setTema(baru)
      pasangTema(baru)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const ganti = useCallback(() => {
    setTema((lama) => {
      const baru: Tema = lama === 'gelap' ? 'terang' : 'gelap'
      pasangTema(baru)
      return baru
    })
  }, [])

  const set = useCallback((baru: Tema) => {
    setTema(baru)
    pasangTema(baru)
  }, [])

  return { tema, ganti, set, temaAwal: temaAwal() }
}
