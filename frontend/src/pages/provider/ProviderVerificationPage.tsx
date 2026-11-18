import { CheckCircle2, Clock, Link2, ShieldAlert, Upload } from 'lucide-react'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useSesi } from '@/lib/sesi'
import { api, ApiError } from '@/lib/api'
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
  const { pengguna } = useSesi()
  const profil = pengguna?.providerProfile
  const verifikasi = profil?.verificationStatus ?? 'belum'
  const qc = useQueryClient()

  const [ktp, setKtp] = useState<File | null>(null)
  const [tautan, setTautan] = useState(profil?.portfolioUrl ?? '')
  const [bankNama, setBankNama] = useState(profil?.bankName ?? '')
  const [bankNomor, setBankNomor] = useState('')
  const [bankPemilik, setBankPemilik] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  // Mengajukan hanya masuk akal saat belum ada pengajuan berjalan atau
  // pengajuan sebelumnya ditolak. Saat menunggu, formulir diganti keterangan —
  // mengirim ulang hanya membuat antrean admin berisi pengajuan kembar.
  const bisaMengajukan = verifikasi === 'belum' || verifikasi === 'belum_diajukan' || verifikasi === 'ditolak'
  const sudahMengajukan = verifikasi === 'menunggu' || verifikasi === 'disetujui'

  const ajukan = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      fd.append('portfolioUrl', tautan)
      fd.append('bankName', bankNama)
      fd.append('bankAccount', bankNomor)
      fd.append('bankHolder', bankPemilik)
      if (ktp) fd.append('ktp', ktp)
      return api('/api/v1/provider/verification', { method: 'POST', body: fd })
    },
    onSuccess: async () => {
      setGalat(null)
      setKtp(null)
      // Kunci sesi bernama `sesi` (lihat lib/sesi.tsx). Invalidasi kunci lain
      // tidak menyentuh cache yang dibaca halaman ini, jadi status verifikasi
      // tetap "Belum diajukan" padahal server sudah menyimpan pengajuannya.
      await qc.invalidateQueries({ queryKey: ['sesi'] })
    },
    onError: (e) => {
      setGalat(e instanceof ApiError ? e.message : 'Pengajuan gagal dikirim.')
    },
  })

  // Riwayat hanya memuat kejadian yang benar-benar tercatat di profil.
  const riwayat = [
    ...(profil?.submittedAt
      ? [
          {
            id: 'v-2',
            waktu: profil.submittedAt,
            judul: 'Pengajuan verifikasi dikirim',
            keterangan: 'Dokumen diterima sistem dan menunggu pemeriksaan admin.',
            status: 'menunggu' as const,
          },
        ]
      : []),
    ...(profil?.verifiedAt
      ? [
          {
            id: 'v-3',
            waktu: profil.verifiedAt,
            judul: 'Verifikasi disetujui',
            keterangan: 'Diperiksa admin. Penawaran Anda bisa diterima pelanggan.',
            status: 'disetujui' as const,
          },
        ]
      : []),
  ]

  return (
    <ShellSesi judul="Verifikasi" hanya={['user', 'admin', 'super_admin']} perluProfilJasa>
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
            <h3 className="mb-2.5 text-[13px] font-bold text-teks">
              {sudahMengajukan ? 'Pengajuan Anda' : 'Cara mengajukan'}
            </h3>

            {bisaMengajukan ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  ajukan.mutate()
                }}
                className="flex flex-col gap-2.5"
              >
                {galat && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-500/10 px-2.5 py-2 text-[11.5px] text-red-700 dark:text-red-400"
                  >
                    {galat}
                  </p>
                )}

                <div className="rounded-lg border border-kaca-garis p-2.5">
                  <label
                    htmlFor="ktp"
                    className="flex items-center gap-1.5 text-[11.5px] font-semibold text-teks"
                  >
                    <Upload size={12} aria-hidden className="text-teks-samar" />
                    Foto KTP
                  </label>
                  <p className="mt-0.5 text-[10.5px] text-teks-samar">
                    Hanya admin yang bisa membuka berkas ini. JPG atau PNG, maks 5 MB.
                  </p>
                  <input
                    id="ktp"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setKtp(e.target.files?.[0] ?? null)}
                    className="mt-2 w-full text-[11px] text-teks-kedua file:mr-2 file:rounded-md file:border-0 file:bg-utama/10 file:px-2.5 file:py-1.5 file:text-[11px] file:font-semibold file:text-utama-teks"
                  />
                </div>

                <div className="rounded-lg border border-kaca-garis p-2.5">
                  <label
                    htmlFor="tautan-portofolio"
                    className="flex items-center gap-1.5 text-[11.5px] font-semibold text-teks"
                  >
                    <Link2 size={12} aria-hidden className="text-teks-samar" />
                    Tautan portofolio
                  </label>
                  <p className="mt-0.5 text-[10.5px] text-teks-samar">
                    Tiga karya minimal, bisa dibuka tanpa login.
                  </p>
                  <input
                    id="tautan-portofolio"
                    type="url"
                    value={tautan}
                    onChange={(e) => setTautan(e.target.value)}
                    placeholder="https://"
                    className="mt-2 h-9 w-full rounded-lg border border-kaca-garis bg-transparent px-2.5 text-[11.5px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama dark:focus:border-cyan dark:focus:outline-cyan"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="col-span-2">
                    <label htmlFor="bank-nama" className="text-[11px] font-medium text-teks-kedua">
                      Nama bank
                    </label>
                    <input
                      id="bank-nama"
                      value={bankNama}
                      onChange={(e) => setBankNama(e.target.value)}
                      placeholder="BCA"
                      className="mt-1 h-9 w-full rounded-lg border border-kaca-garis bg-transparent px-2.5 text-[11.5px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama dark:focus:border-cyan dark:focus:outline-cyan"
                    />
                  </div>
                  <div>
                    <label htmlFor="bank-nomor" className="text-[11px] font-medium text-teks-kedua">
                      Nomor rekening
                    </label>
                    <input
                      id="bank-nomor"
                      inputMode="numeric"
                      value={bankNomor}
                      onChange={(e) => setBankNomor(e.target.value.replace(/\D/g, ''))}
                      placeholder="1234567890"
                      className="mono mt-1 h-9 w-full rounded-lg border border-kaca-garis bg-transparent px-2.5 text-[11.5px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama dark:focus:border-cyan dark:focus:outline-cyan"
                    />
                  </div>
                  <div>
                    <label htmlFor="bank-pemilik" className="text-[11px] font-medium text-teks-kedua">
                      Atas nama
                    </label>
                    <input
                      id="bank-pemilik"
                      value={bankPemilik}
                      onChange={(e) => setBankPemilik(e.target.value)}
                      placeholder="Nama sesuai buku tabungan"
                      className="mt-1 h-9 w-full rounded-lg border border-kaca-garis bg-transparent px-2.5 text-[11.5px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama dark:focus:border-cyan dark:focus:outline-cyan"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={ajukan.isPending || !ktp || !tautan || !bankNama || !bankNomor || !bankPemilik}
                  className="mt-1 self-start"
                >
                  {ajukan.isPending ? 'Mengirim…' : 'Ajukan verifikasi'}
                </Button>
              </form>
            ) : (
              <p className="text-[11.5px] leading-relaxed text-teks-kedua">
                {verifikasi === 'menunggu'
                  ? 'Pengajuan Anda sedang diperiksa admin. Anda akan melihat hasilnya di halaman ini.'
                  : verifikasi === 'disetujui'
                    ? 'Akun Anda sudah terverifikasi. Penawaran Anda bisa diterima pelanggan.'
                    : 'Ajukan ulang setelah memperbaiki dokumen yang ditolak.'}
              </p>
            )}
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
    </ShellSesi>
  )
}
