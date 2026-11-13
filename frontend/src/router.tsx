import { createBrowserRouter } from 'react-router'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { LandingPage } from '@/pages/public/LandingPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { PlaceholderPage } from '@/pages/public/PlaceholderPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'masuk', element: <LoginPage /> },
      { path: 'daftar', element: <RegisterPage /> },
      {
        path: 'lupa-sandi',
        element: (
          <PlaceholderPage
            gelombang="Gelombang 2"
            judul="Lupa kata sandi"
            keterangan="Pemulihan kata sandi lewat surel dipasang bersama backend autentikasi. Untuk sekarang, hubungi dukungan bila akun Anda terkunci."
          />
        ),
      },
      {
        path: 'ketentuan',
        element: (
          <PlaceholderPage
            gelombang="Gelombang 4"
            judul="Ketentuan layanan"
            keterangan="Aturan penawaran, pembayaran, revisi, dan sengketa ditulis di sini sebelum situs dibuka untuk umum."
          />
        ),
      },
      {
        path: 'privasi',
        element: (
          <PlaceholderPage
            gelombang="Gelombang 4"
            judul="Kebijakan privasi"
            keterangan="Apa yang disimpan, berapa lama, dan siapa yang bisa melihatnya. Percakapan disimpan sebagai bukti sengketa."
          />
        ),
      },
      {
        path: 'kategori',
        element: (
          <PlaceholderPage
            gelombang="Gelombang 1, Tugas 8"
            judul="Jelajahi kategori"
            keterangan="Daftar layanan dengan penyaring kategori dua tingkat akan muncul di sini."
          />
        ),
      },
      {
        path: 'dasbor',
        element: (
          <PlaceholderPage
            gelombang="Gelombang 1, Tugas 10"
            judul="Dasbor"
            keterangan="Ringkasan order, penawaran masuk, dan percakapan Anda. Masih dibangun."
          />
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
