import { Link, useNavigate, useSearchParams } from 'react-router'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { Tabs } from '@/components/ui/Tabs'
import { tujuanSetelahMasuk, TUJUAN_DAFTAR_PENYEDIA } from '@/lib/rute'

export function RegisterPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const penyedia = params.get('peran') === 'penyedia'
  const peran = penyedia ? 'penyedia' : 'customer'

  return (
    <div className="relative mx-auto flex max-w-md flex-col px-5 py-10 sm:px-0">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--utama-pendar), transparent 70%)' }}
      />

      <div className="kaca relative p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-teks">
          Buat akun
        </h1>
        <p className="mt-1.5 mb-5 text-sm text-teks-kedua">
          Satu akun, satu peran. Pilih mau memesan atau menawarkan jasa, dan itu tidak bisa diubah belakangan.
        </p>

        <Tabs
          className="mb-6 w-full"
          items={[
            { value: 'customer', label: 'Saya pemesan' },
            { value: 'penyedia', label: 'Saya pembuat jasa' },
          ]}
          aktif={peran}
          onChange={(v) =>
            setParams(v === 'penyedia' ? { peran: 'penyedia' } : {}, { replace: true })
          }
        />

        <RegisterForm
          peran={peran}
          onSuccess={(pengguna) =>
            // Tab "Saya pembuat jasa" mengantar ke formulir buka jasa, bukan ke
            // dasbor pelanggan. Tanpa profil jasa, dasbor penyedia hanya
            // menampilkan spanduk "belum mengajukan verifikasi" tanpa jalan
            // masuk — orang mengira pendaftarannya gagal.
            navigate(penyedia ? TUJUAN_DAFTAR_PENYEDIA : tujuanSetelahMasuk(pengguna))
          }
        />

        <p className="mt-6 text-center text-sm text-teks-kedua">
          Sudah punya akun?{' '}
          <Link to="/masuk" className="font-semibold text-utama hover:underline dark:text-cyan">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  )
}
