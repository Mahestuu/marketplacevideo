/**
 * Ke mana orang diarahkan setelah masuk atau mendaftar.
 *
 * Satu akun bisa dua peran: pelanggan yang juga pembuat jasa. Karena itu
 * tujuan tidak ditentukan `role` saja — `role` selalu `user` untuk keduanya.
 * Yang membedakan adalah ada tidaknya profil jasa. Tanpa ini, editor yang
 * baru membuka jasa mendarat di dasbor pelanggan dan mengira pendaftarannya
 * gagal, karena tidak ada satu pun menu jasa yang terlihat.
 */
export function tujuanSetelahMasuk(peran: {
  role: string
  providerProfile?: unknown
}): string {
  if (peran.role === 'admin' || peran.role === 'super_admin') return '/admin'
  if (peran.providerProfile) return '/penyedia/dashboard'
  return '/dashboard'
}

/** Tujuan setelah mendaftar lewat tab "Saya pembuat jasa". */
export const TUJUAN_DAFTAR_PENYEDIA = '/penyedia/buka'
