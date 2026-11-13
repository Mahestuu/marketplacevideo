export type Role = 'user' | 'admin' | 'super_admin'

export type UserStatus = 'aktif' | 'tertunda' | 'ditangguhkan'

export type VerificationStatus = 'belum' | 'menunggu' | 'disetujui' | 'ditolak'

export interface ProviderProfile {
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

export interface User {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  avatarUrl: string | null
  hasPassword: boolean
  providerProfile: ProviderProfile | null
  createdAt: string
}
