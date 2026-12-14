import { Link, useNavigate, useSearchParams } from 'react-router'
import { LoginForm } from '@/features/auth/LoginForm'
import { tujuanSetelahMasuk } from '@/lib/rute'

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // ?lanjut= diisi ShellSesi saat tamu mencoba membuka halaman dasbor.
  const lanjut = params.get('lanjut')
  const gagal = params.get('gagal')

  return (
    <div className="relative mx-auto flex max-w-md flex-col px-4 py-4 sm:px-0 sm:py-10">
      {/* pendar radial biru samar di belakang kartu */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--utama-pendar), transparent 70%)' }}
      />

      <div className="kaca relative p-5 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-teks">
          Masuk
        </h1>
        <p className="mt-1.5 mb-5 text-sm text-teks-kedua">
          Masuk untuk lanjut ke order dan chat Anda.
        </p>

        {gagal === 'belum-diatur' && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-amber/30 bg-amber/[0.07] px-3 py-2 text-[11.5px] text-amber-teks"
          >
            Login pakai Google belum aktif di server ini. Sementara pakai email dan kata sandi.
          </p>
        )}

        <LoginForm
          onSuccess={(pengguna) =>
            navigate(lanjut ? decodeURIComponent(lanjut) : tujuanSetelahMasuk(pengguna))
          }
        />

        <p className="mt-6 text-center text-sm text-teks-kedua">
          Belum punya akun?{' '}
          <Link to="/daftar" className="font-semibold text-utama hover:underline dark:text-cyan">
            Daftar
          </Link>
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-teks-samar">
        Ingin menawarkan jasa?{' '}
        <Link to="/daftar?peran=penyedia" className="text-teks-kedua hover:underline">
          Daftar sebagai editor
        </Link>
      </p>
    </div>
  )
}
