export type Role = 'user' | 'admin' | 'super_admin'

export type UserStatus = 'aktif' | 'tertunda' | 'ditangguhkan'

export type VerificationStatus = 'belum' | 'belum_diajukan' | 'menunggu' | 'disetujui' | 'ditolak'

/** Profil penyedia ringkas — bentuk yang dikirim /auth/me. */
export interface ProviderProfileRingkas {
  username?: string | null
  displayName: string
  verificationStatus: VerificationStatus
  verificationNote?: string | null
  city?: string | null
  skills?: string[]
  bio?: string | null
  ratingAvg: number
  reviewCount: number
  ordersDone: number
  disputesLost?: number
  bankName?: string | null
  bankAccountMasked?: string | null
  submittedAt?: string | null
  verifiedAt?: string | null
  portfolioUrl?: string | null
}

export interface ProviderProfile {
  username: string | null
  displayName: string
  bio: string
  skills: string[]
  city: string
  verificationStatus: VerificationStatus
  verificationNote: string | null
  ratingAvg: number | null
  reviewCount: number
  ordersDone: number
  disputesLost: number
  bankName: string
  bankAccountMasked: string
}

/** Pengguna yang sedang masuk — dari /auth/me. */
export interface PenggunaMasuk {
  id: number
  name: string
  email: string
  role: Role
  status: UserStatus
  avatarUrl: string | null
  phone: string | null
  inisial: string
  bisaJual: boolean
  /** Niat akun saat mendaftar. Pelanggan tidak bisa membuka jasa. */
  accountType: 'customer' | 'provider'
  providerProfile: ProviderProfileRingkas | null
}

/** Pengguna lain seperti yang tampil di kartu order/percakapan. */
export interface User {
  id: number
  name: string
  inisial: string
  avatarUrl: string | null
  email?: string
  /**
   * Ringkasan profil editor bila orang ini membuka jasa. Dipakai percakapan
   * untuk menentukan apakah tombol kirim penawaran terbuka — verifikasi
   * adalah syarat berkomitmen harga, bukan syarat mengobrol.
   */
  providerProfile?: ProviderProfileRingkas | null
}

export interface UserAdmin extends User {
  email: string
  role: Role
  status: UserStatus
}
