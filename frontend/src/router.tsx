import { createBrowserRouter, type RouteObject } from 'react-router'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { LandingPage } from '@/pages/public/LandingPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { PlaceholderPage } from '@/pages/public/PlaceholderPage'
import { KategoriIndexPage } from '@/pages/public/KategoriIndexPage'
import { KategoriIndukPage } from '@/pages/public/KategoriIndukPage'
import { KategoriAnakPage } from '@/pages/public/KategoriAnakPage'
import { ProfilEditorPage } from '@/pages/public/ProfilEditorPage'
import { LayananDetailPage } from '@/pages/public/LayananDetailPage'

/**
 * Dasbor admin dipecah jadi chunk sendiri. Pengunjung beranda tidak perlu
 * mengunduh kode admin, dan bundel awal tetap di bawah 500 kB.
 */
const muatAdmin = () => import('@/pages/admin/AdminOverviewPage')
const muatVerifikasi = () => import('@/pages/admin/AdminVerificationPage')
const muatSengketa = () => import('@/pages/admin/AdminDisputePage')
const muatKategori = () => import('@/pages/admin/AdminCategoryPage')
const muatPengguna = () => import('@/pages/admin/AdminUserPage')
const muatPengaturan = () => import('@/pages/admin/AdminSettingsPage')

/** Dasbor pelanggan juga dipecah: pengunjung beranda tidak perlu mengunduhnya. */
const muatDasbor = () => import('@/pages/customer/CustomerDashboardPage')
const muatOrder = () => import('@/pages/customer/CustomerOrderPage')
const muatPesan = () => import('@/pages/percakapan/PercakapanPage')
const muatPesanIndex = () => import('@/pages/percakapan/PercakapanIndexPage')

/** Dasbor pembuat jasa. */
const muatPenyedia = () => import('@/pages/provider/ProviderDashboardPage')
const muatLayanan = () => import('@/pages/provider/ProviderServicesPage')
const muatVerifikasiPenyedia = () => import('@/pages/provider/ProviderVerificationPage')
const muatPortofolio = () => import('@/pages/provider/ProviderPortfolioPage')
const muatBukaJasa = () => import('@/pages/provider/BukaJasaPage')

const rutePenyedia: RouteObject[] = [
  { path: 'dashboard', lazy: async () => ({ Component: (await muatPenyedia()).ProviderDashboardPage }) },
  { path: 'layanan', lazy: async () => ({ Component: (await muatLayanan()).ProviderServicesPage }) },
  { path: 'portofolio', lazy: async () => ({ Component: (await muatPortofolio()).ProviderPortfolioPage }) },
  { path: 'buka', lazy: async () => ({ Component: (await muatBukaJasa()).BukaJasaPage }) },
  { path: 'verifikasi', lazy: async () => ({ Component: (await muatVerifikasiPenyedia()).ProviderVerificationPage }) },
]

const ruteAdmin: RouteObject[] = [
  { index: true, lazy: async () => ({ Component: (await muatAdmin()).AdminOverviewPage }) },
  { path: 'verifikasi', lazy: async () => ({ Component: (await muatVerifikasi()).AdminVerificationPage }) },
  { path: 'sengketa', lazy: async () => ({ Component: (await muatSengketa()).AdminDisputePage }) },
  { path: 'kategori', lazy: async () => ({ Component: (await muatKategori()).AdminCategoryPage }) },
  { path: 'pengguna', lazy: async () => ({ Component: (await muatPengguna()).AdminUserPage }) },
  { path: 'pengaturan', lazy: async () => ({ Component: (await muatPengaturan()).AdminSettingsPage }) },
]

export const router = createBrowserRouter([
  {
    path: '/admin',
    children: ruteAdmin,
  },
  {
    path: '/penyedia',
    children: rutePenyedia,
  },
  {
    path: '/dashboard',
    lazy: async () => ({ Component: (await muatDasbor()).CustomerDashboardPage }),
  },
  {
    path: '/order/:code',
    lazy: async () => ({ Component: (await muatOrder()).CustomerOrderPage }),
  },
  {
    path: '/pesan',
    lazy: async () => ({ Component: (await muatPesanIndex()).PercakapanIndexPage }),
  },
  {
    path: '/pesan/:code',
    lazy: async () => ({ Component: (await muatPesan()).PercakapanPage }),
  },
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
            gelombang="Gelombang 4"
            judul="Lupa kata sandi"
            keterangan="Pemulihan kata sandi lewat surel belum dipasang. Untuk sekarang, hubungi dukungan bila akun Anda terkunci."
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
        element: <KategoriIndexPage />,
      },
      {
        path: 'kategori/:induk',
        element: <KategoriIndukPage />,
      },
      {
        path: 'kategori/:induk/:anak',
        element: <KategoriAnakPage />,
      },
      {
        path: 'penyedia/:username',
        element: <ProfilEditorPage />,
      },
      {
        path: 'layanan/:slug',
        element: <LayananDetailPage />,
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
