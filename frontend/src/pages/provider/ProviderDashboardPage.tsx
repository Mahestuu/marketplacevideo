import { Link } from 'react-router'
import { AlertTriangle, Briefcase, CheckCircle2, Clock, ShieldAlert, Wallet } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useLayanan, useOrder, useRingkasanPenyedia } from '@/lib/data'
import { useSesi } from '@/lib/sesi'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EarningsCard } from '@/features/provider/EarningsCard'
import { IncomingRequests } from '@/features/provider/IncomingRequests'
import { WorkQueue } from '@/features/provider/WorkQueue'

export function ProviderDashboardPage() {
  const { pengguna } = useSesi()
  const { data: order = [] } = useOrder()
  const { data: ringkas } = useRingkasanPenyedia()
  const { data: layanan = [] } = useLayanan({ provider: pengguna?.id })

  const verifikasi = pengguna?.providerProfile?.verificationStatus ?? 'belum'
  const layananAktif = ringkas?.services ?? layanan.filter((s) => s.status === 'aktif').length

  const masuk = order.filter(
    (o) => o.status === 'menunggu_pembayaran' || o.status === 'menunggu_konfirmasi',
  ).length
  const berjalan = order.filter(
    (o) => o.status === 'dikerjakan' || o.status === 'revisi' || o.status === 'menunggu_tinjauan',
  ).length

  const spanduk =
    verifikasi === 'disetujui'
      ? {
          Ikon: CheckCircle2,
          kelas: 'border-emerald/30 bg-emerald/[0.07]',
          warnaIkon: 'text-emerald-teks',
          judul: 'Akun Anda terverifikasi',
          isi: 'Penawaran Anda bisa diterima pelanggan. Verifikasi diperiksa ulang setiap kali penawaran diterima.',
        }
      : verifikasi === 'menunggu'
        ? {
            Ikon: Clock,
            kelas: 'border-cyan/30 bg-cyan/[0.07]',
            warnaIkon: 'text-cyan-teks',
            judul: 'Pengajuan verifikasi sedang diperiksa',
            isi: 'Anda belum bisa menerima order sampai pengajuan ini disetujui admin.',
          }
        : verifikasi === 'ditolak'
          ? {
              Ikon: ShieldAlert,
              kelas: 'border-red-500/30 bg-red-500/[0.07]',
              warnaIkon: 'text-red-600 dark:text-red-400',
              judul: 'Pengajuan verifikasi ditolak',
              isi: 'Periksa kembali dokumen yang Anda kirim, lalu ajukan ulang.',
            }
          : {
              Ikon: AlertTriangle,
              kelas: 'border-amber/30 bg-amber/[0.07]',
              warnaIkon: 'text-amber-teks',
              judul: 'Anda belum mengajukan verifikasi',
              isi: 'Tanpa verifikasi, penawaran Anda tidak bisa diterima pelanggan.',
            }

  return (
    <ShellSesi judul="Dasbor pembuat jasa" hanya={['user', 'admin', 'super_admin']} perluProfilJasa>
      <div className="flex flex-col gap-4">
        <div className={`flex items-start gap-2.5 rounded-xl border p-3 ${spanduk.kelas}`}>
          <spanduk.Ikon size={15} aria-hidden className={`mt-0.5 shrink-0 ${spanduk.warnaIkon}`} />
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-teks">{spanduk.judul}</p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-teks-kedua">{spanduk.isi}</p>
          </div>
          <StatusBadge kind="verifikasi" value={verifikasi} className="shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <EarningsCard data={order} total={ringkas?.earnings} />

          {[
            { label: 'Permintaan masuk', nilai: masuk, Ikon: Clock, nada: 'text-cyan-teks' },
            { label: 'Sedang dikerjakan', nilai: berjalan, Ikon: Wallet, nada: 'text-purple-teks' },
            { label: 'Layanan aktif', nilai: layananAktif, Ikon: Briefcase, nada: 'text-emerald-teks' },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-kaca-garis bg-kaca/60 p-3.5 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-teks-kedua">{k.label}</p>
                <k.Ikon size={14} aria-hidden className={`shrink-0 ${k.nada}`} />
              </div>
              <p className="mono text-2xl leading-none font-bold text-teks">{k.nilai}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-bold text-teks">Permintaan masuk</h2>
              <span className="mono text-[10px] text-teks-samar">batas konfirmasi 3 hari</span>
            </div>
            <IncomingRequests data={order} />
            <p className="mt-3 border-t border-kaca-garis pt-2.5 text-[10.5px] leading-relaxed text-teks-samar">
              Kalau tidak dikonfirmasi dalam 3×24 jam, pelanggan bisa mengeskalasi ke admin.
            </p>
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-bold text-teks">Pekerjaan berjalan</h2>
              <Link
                to="/penyedia/layanan"
                className="text-[11px] font-semibold text-utama dark:text-cyan"
              >
                Layanan saya
              </Link>
            </div>
            <WorkQueue data={order} />
          </Card>
        </div>
      </div>
    </ShellSesi>
  )
}
