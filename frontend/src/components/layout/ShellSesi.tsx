import { Navigate, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { AppShell } from './AppShell'
import { useSesi } from '@/lib/sesi'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { tujuanSetelahMasuk } from '@/lib/rute'
import type { Role } from '@/types'

/**
 * Pembungkus dasbor: mengambil pengguna dari sesi, bukan dari data contoh.
 * Tamu dialihkan ke /masuk dengan tujuan semula supaya tidak mendarat buta.
 * `hanya` menjaga halaman yang bukan hak semua peran.
 */
export function ShellSesi({
  judul,
  hanya,
  perluProfilJasa,
  children,
}: {
  judul: string
  hanya?: Role[]
  /**
   * Halaman milik pembuat jasa. Tanpa profil jasa, orangnya diantar ke
   * formulir buka jasa — bukan dibiarkan melihat dasbor penyedia kosong yang
   * membuatnya mengira sudah terdaftar sebagai editor.
   */
  perluProfilJasa?: boolean
  children: ReactNode
}) {
  const { pengguna, memuat } = useSesi()
  const lokasi = useLocation()

  if (memuat) {
    return (
      <div className="kisi-latar grid min-h-dvh place-items-center px-4">
        <p className="text-sm text-teks-kedua" role="status">
          Memuat sesi…
        </p>
      </div>
    )
  }

  if (!pengguna) {
    const tujuan = encodeURIComponent(lokasi.pathname + lokasi.search)
    return <Navigate to={`/masuk?lanjut=${tujuan}`} replace />
  }

  // Halaman jasa menuntut profil jasa. Gerbang ini sengaja terpisah dari
  // `hanya`: `role` selalu `user` untuk pelanggan maupun editor, jadi peran
  // tidak bisa dipakai membedakan keduanya.
  if (perluProfilJasa && !pengguna.providerProfile) {
    return <Navigate to="/penyedia/buka" replace />
  }

  // Peran yang tidak berhak tidak dibiarkan melihat kerangka kosong: mereka
  // dikembalikan ke dasbornya sendiri dengan alasan yang jelas.
  if (hanya && !hanya.includes(pengguna.role)) {
    return (
      <AppShell
        peran={pengguna.role}
        judul="Akses ditolak"
        user={{
          id: pengguna.id,
          name: pengguna.name,
          inisial: pengguna.inisial,
          email: pengguna.email,
          avatarUrl: pengguna.avatarUrl,
        }}
        statusVerifikasi={pengguna.providerProfile?.verificationStatus ?? null}
        punyaProfilJasa={Boolean(pengguna.providerProfile)}

        tipeAkun={pengguna.accountType}
      >
        <Card className="p-4">
          <EmptyState
            judul="Halaman ini bukan untuk peran Anda"
            keterangan={`Akun Anda masuk sebagai ${pengguna.role}. Halaman yang Anda buka hanya untuk ${hanya.join(', ')}.`}
            aksi={
              <a
                href={tujuanSetelahMasuk(pengguna)}
                className="inline-flex h-10 items-center rounded-lg border border-kaca-garis px-3 text-[12px] font-semibold text-teks"
              >
                Ke dasbor saya
              </a>
            }
          />
        </Card>
      </AppShell>
    )
  }

  return (
    <AppShell
      peran={pengguna.role}
      judul={judul}
      user={{
        id: pengguna.id,
        name: pengguna.name,
        inisial: pengguna.inisial,
        email: pengguna.email,
        avatarUrl: pengguna.avatarUrl,
      }}
      statusVerifikasi={pengguna.providerProfile?.verificationStatus ?? null}
      punyaProfilJasa={Boolean(pengguna.providerProfile)}

      tipeAkun={pengguna.accountType}
    >
      {children}
    </AppShell>
  )
}
