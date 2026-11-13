import { CheckCircle2, Clock, FileText, Link2, ShieldAlert, Upload } from 'lucide-react'
import { currentProvider } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'

const syarat = [
  'Kartu identitas yang masih berlaku (KTP atau paspor)',
  'Nomor rekening atas nama sendiri, bukan nama orang lain',
  'Tautan portofolio yang bisa dibuka publik minimal tiga karya',
  'Riwayat kerja: alat yang dipakai dan pengalaman yang bisa diverifikasi',
]

export function ProviderVerificationPage() {
  const profil = currentProvider.providerProfile
  const verifikasi = profil?.verificationStatus ?? 'belum'
  const disetujui = verifikasi === 'disetujui'

  const riwayat = [
    {
      id: 'v-1',
      waktu: currentProvider.createdAt,
      judul: 'Akun dibuat',
      keterangan: 'Belum ada pengajuan verifikasi.',
      status: 'belum' as const,
    },
    ...(verifikasi !== 'belum'
      ? [
          {
            id: 'v-2',
            waktu: new Date(new Date(currentProvider.createdAt).getTime() + 86_400_000).toISOString(),
            judul: 'Pengajuan verifikasi dikirim',
            keterangan: 'KTP dan tautan portofolio diterima sistem.',
            status: 'menunggu' as const,
          },
        ]
      : []),
    ...(disetujui
      ? [
          {
            id: 'v-3',
            waktu: new Date(new Date(currentProvider.createdAt).getTime() + 2 * 86_400_000).toISOString(),
            judul: 'Verifikasi disetujui',
            keterangan: 'Diperiksa admin. Penawaran Anda bisa diterima pelanggan.',
            status: 'disetujui' as const,
          },
        ]
      : []),
  ]

  return (
    <AppShell
      peran={currentProvider.role}
      judul="Verifikasi"
      user={currentProvider}
      statusVerifikasi={verifikasi}
    >
      <div className="flex flex-col gap-4">
        <Card className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-teks">Status verifikasi</h2>
              <p className="mt-0.5 max-w-lg text-[11.5px] leading-relaxed text-teks-kedua">
                Verifikasi menggantikan jaminan uang. Platform tidak menahan pembayaran, jadi
                identitas dan rekening Anda yang diperiksa.
              </p>
            </div>
            <StatusBadge kind="verifikasi" value={verifikasi} />
          </div>

          {verifikasi === 'ditolak' && profil?.verificationNote && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/[0.07] p-2.5">
              <ShieldAlert
                size={13}
                aria-hidden
                className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
              />
              <p className="text-[11.5px] leading-relaxed text-teks-kedua">
                {profil.verificationNote}
              </p>
            </div>
          )}

          <dl className="mono mt-3 flex flex-col gap-1.5 rounded-lg bg-teks/[0.03] p-3 text-[11px]">
            {[
              ['nama tampil', profil?.displayName ?? '-'],
              ['kota', profil?.city ?? '-'],
              ['rekening', `${profil?.bankName ?? '-'} ${profil?.bankAccountMasked ?? ''}`],
              ['order selesai', String(profil?.ordersDone ?? 0)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3">
                <dt className="text-teks-samar">{k}</dt>
                <dd className="text-right font-medium text-teks">{v}</dd>
              </div>
            ))}
            {/* Sengketa yang dikalahkan diberi nada bahaya: itu catatan buruk,
                bukan sekadar angka lain sebaris dengan order selesai. */}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-teks-samar">sengketa kalah</dt>
              <dd
                className={
                  (profil?.disputesLost ?? 0) > 0
                    ? 'text-right font-semibold text-amber-teks'
                    : 'text-right font-medium text-teks'
                }
              >
                {profil?.disputesLost ?? 0}
              </dd>
            </div>
          </dl>

          <p className="mt-2.5 text-[10.5px] leading-relaxed text-teks-samar">
            Rekening dikunci selama ada order aktif. Perubahan rekening saat order berjalan
            ditolak sistem.
          </p>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-4">
            <h3 className="mb-2.5 flex items-center gap-1.5 text-[13px] font-bold text-teks">
              <CheckCircle2 size={13} aria-hidden className="text-cyan-teks" />
              Yang diperiksa
            </h3>
            <ul className="flex flex-col gap-1.5">
              {syarat.map((s) => (
                <li key={s} className="flex items-start gap-2 text-[11.5px] text-teks-kedua">
                  <span
                    aria-hidden
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan"
                  />
                  {s}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2.5 text-[13px] font-bold text-teks">Cara mengajukan</h3>

            <div className="flex flex-col gap-2.5">
              <div className="rounded-lg border border-kaca-garis p-2.5">
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-teks">
                  <Upload size={12} aria-hidden className="text-teks-samar" />
                  Unggah dokumen
                </p>
                <p className="mt-0.5 text-[10.5px] text-teks-samar">
                  KTP dan buku rekening. Hanya admin yang bisa membuka berkas ini.
                </p>
                {/* GELOMBANG 3: unggah belum tersambung */}
                <Button varian="kedua" ukuran="sm" disabled className="mt-2" aria-label="Pilih berkas, belum aktif">
                  <FileText size={12} aria-hidden />
                  Pilih berkas
                </Button>
              </div>

              <div className="rounded-lg border border-kaca-garis p-2.5">
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-teks">
                  <Link2 size={12} aria-hidden className="text-teks-samar" />
                  Tautan portofolio
                </p>
                <p className="mt-0.5 text-[10.5px] text-teks-samar">
                  Tiga karya minimal, bisa dibuka tanpa login.
                </p>
                <label htmlFor="tautan-portofolio" className="sr-only">
                  Tautan portofolio
                </label>
                <input
                  id="tautan-portofolio"
                  type="url"
                  disabled
                  placeholder="https://"
                  className="mt-2 h-10 w-full rounded-lg border border-kaca-garis bg-transparent px-2.5 text-[11.5px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama disabled:cursor-not-allowed disabled:opacity-60 dark:focus:border-cyan dark:focus:outline-cyan"
                />
              </div>
            </div>

            <p className="mt-2.5 text-[10.5px] leading-relaxed text-teks-samar">
              Pengajuan dan unggahan tersambung di Gelombang 3. Halaman ini menampilkan bentuknya,
              bukan menerima berkas.
            </p>
          </Card>
        </div>

        <Card className="p-4">
          <h3 className="mb-3 flex items-center gap-1.5 text-[13px] font-bold text-teks">
            <Clock size={13} aria-hidden className="text-teks-samar" />
            Riwayat pengajuan
          </h3>

          <ol className="flex flex-col gap-2.5">
            {riwayat.map((r) => (
              <li key={r.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-utama ring-4 ring-utama/12 dark:bg-cyan dark:ring-cyan/12"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[12px] font-semibold text-teks">{r.judul}</p>
                    <StatusBadge kind="verifikasi" value={r.status} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-teks-kedua">{r.keterangan}</p>
                  <p className="mono text-[10px] text-teks-samar">
                    {new Date(r.waktu).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </AppShell>
  )
}
