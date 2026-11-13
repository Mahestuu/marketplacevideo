import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router'
import type { Role } from '@/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleButton } from './GoogleButton'

const skema = z.object({
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak sah'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
})

type Nilai = z.infer<typeof skema>

interface Props {
  onSuccess?: (peran: Role) => void
}

export function LoginForm({ onSuccess }: Props) {
  const [lihatSandi, setLihatSandi] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Nilai>({
    resolver: zodResolver(skema),
    mode: 'onSubmit',
  })

  const kirim = async (_nilai: Nilai) => {
    // GELOMBANG 2: ganti dengan POST /api/v1/auth/login
    await new Promise((r) => setTimeout(r, 400))
    onSuccess?.('user')
  }

  return (
    <form onSubmit={handleSubmit(kirim)} className="flex flex-col gap-4" noValidate>
      <GoogleButton />

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-kaca-garis" />
        <span className="text-xs text-teks-samar">atau</span>
        <span className="h-px flex-1 bg-kaca-garis" />
      </div>

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="nama@contoh.id"
        galat={errors.email?.message}
        {...register('email')}
      />

      <div className="relative">
        <Input
          label="Kata sandi"
          type={lihatSandi ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Minimal 8 karakter"
          galat={errors.password?.message}
          className="pr-11"
          {...register('password')}
        />
        <button
          type="button"
          onClick={() => setLihatSandi((v) => !v)}
          aria-label={lihatSandi ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          className="absolute top-[30px] right-3 rounded-md p-1 text-teks-samar transition-colors hover:text-teks"
        >
          {lihatSandi ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
        </button>
      </div>

      <div className="-mt-1 flex justify-end">
        <Link
          to="/lupa-sandi"
          className="text-xs font-medium text-teks-kedua hover:text-teks hover:underline"
        >
          Lupa kata sandi?
        </Link>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Memeriksa…' : 'Masuk'}
      </Button>

      <p className="text-center text-xs text-teks-samar">
        Percakapan dan penawaran di platform ini tersimpan sebagai bukti.
      </p>
    </form>
  )
}
