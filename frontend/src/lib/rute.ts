
/** Ke mana pengguna mendarat setelah masuk. Admin tidak perlu melihat dasbor pelanggan. */
export function tujuanSetelahMasuk(role: string): string {
  if (role === 'admin' || role === 'super_admin') return '/admin'
  return '/dashboard'
}
