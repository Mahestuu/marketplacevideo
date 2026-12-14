import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleButton } from './GoogleButton'
import { googleEnabled } from '@/config/app'
import { useSesi } from '@/lib/sesi'
import type { ApiError } from '@/lib/api'

const skema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 huruf'),
    email: z.string().min(1, 'Email wajib diisi').email('Format email tidak sah'),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
    passwordConfirmation: z.string().min(1, 'Ulangi kata sandi Anda'),
    setuju: z
      .boolean()
      .refine((v) => v === true, { message: 'Anda harus menyetujui ketentuan' }),
  })
  .refine((v) => v.password === v.passwordConfirmation, {
    message: 'Kata sandi tidak sama',
    path: ['passwordConfirmation'],
  })

type Nilai = z.infer<typeof skema>

interface Props {
  peran?: 'customer' | 'penyedia'
  /** Menerima pengguna yang baru dibuat — tujuannya bergantung pada profil jasa. */
  onSuccess?: (pengguna: { role: string; providerProfile?: unknown }) => void
}

export function RegisterForm({ peran = 'customer', onSuccess }: Props) {
  const [galatServer, setGalatServer] = useState<string | null>(null)
  const { daftar } = useSesi()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Nilai>({
    resolver: zodResolver(skema),
    mode: 'onSubmit',
  })

  const kirim = async (nilai: Nilai) => {
    setGalatServer(null)
    try {
      const pengguna = await daftar({
        name: nilai.name,
        email: nilai.email,
        password: nilai.password,
        password_confirmation: nilai.passwordConfirmation,
        // Niat akun dicatat saat mendaftar. Server memetakan ini ke
        // `account_type`; pelanggan tidak bisa menjadi editor belakangan.
        accountType: peran === 'penyedia' ? 'provider' : 'customer',
      })
      onSuccess?.(pengguna)
    } catch (e) {
      const err = e as ApiError
      // 422 membawa galat per kolom; ambil yang pertama agar tidak menumpuk.
      const pertama = err.errors ? Object.values(err.errors)[0]?.[0] : null
      setGalatServer(pertama ?? err.message ?? 'Gagal mendaftar. Coba lagi.')
    }
  }

  return (
    <form onSubmit={handleSubmit(kirim)} className="flex flex-col gap-4" noValidate>
      <GoogleButton />
      {googleEnabled && (
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-kaca-garis" />
          <span className="text-xs text-teks-samar">atau</span>
          <span className="h-px flex-1 bg-kaca-garis" />
        </div>
      )}

      <Input
        label="Nama"
        autoComplete="name"
        placeholder="Nama lengkap"
        galat={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="nama@contoh.id"
        galat={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Kata sandi"
        type="password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        galat={errors.password?.message}
        {...register('password')}
      />

      <Input
        label="Ulangi kata sandi"
        type="password"
        autoComplete="new-password"
        placeholder="Ketik ulang"
        galat={errors.passwordConfirmation?.message}
        {...register('passwordConfirmation')}
      />

      <label className="flex cursor-pointer items-start gap-2.5 py-1 text-xs text-teks-kedua">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-kaca-garis accent-[var(--utama)]"
          {...register('setuju')}
        />
        <span>
          Saya setuju percakapan dan penawaran saya disimpan sebagai bukti, dan
          membaca{' '}
          <Link to="/ketentuan" className="font-medium text-utama hover:underline dark:text-cyan">
            ketentuan layanan
          </Link>
          .
        </span>
      </label>
      {errors.setuju && (
        <p className="-mt-2 text-xs font-medium text-red-600 dark:text-red-400">
          {errors.setuju.message}
        </p>
      )}

      {galatServer && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/[0.07] px-3 py-2 text-[11.5px] text-red-700 dark:text-red-300"
        >
          {galatServer}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? 'Membuat akun…' : peran === 'penyedia' ? 'Daftar sebagai penyedia' : 'Buat akun'}
      </Button>
    </form>
  )
}
