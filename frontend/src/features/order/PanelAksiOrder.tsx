import { useRef, useState } from 'react'
import { CheckCircle2, Clock, RefreshCw, Upload, XCircle, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import {
  useBatalkanOrder,
  useBeriUlasan,
  useKirimHasil,
  useKonfirmasiBayar,
  useMintaRevisi,
  useSetujuiHasil,
  useTolakBayar,
  useUnggahBukti,
} from '@/lib/useOrderTulis'
import { formatRupiah } from '@/lib/format'
import { useBukaSengketa } from '@/lib/useAdmin'
import type { Order } from '@/types/order'

const KATEGORI = [
  { nilai: 'pembuat_jasa_hilang', label: 'Pembuat jasa hilang' },
  { nilai: 'bukti_tidak_dikonfirmasi', label: 'Bukti pembayaran tidak dikonfirmasi' },
  { nilai: 'hasil_tidak_sesuai', label: 'Hasil tidak sesuai kesepakatan' },
  { nilai: 'pekerjaan_berhenti', label: 'Pekerjaan berhenti di tengah' },
  { nilai: 'tidak_pernah_diterima', label: 'Hasil tidak pernah diterima' },
] as const

interface Props {
  order: Order
  /** Sisi yang dilihat pengguna. Menentukan tombol mana yang muncul. */
  sisi: 'pelanggan' | 'penyedia'
}

/**
 * Satu panel untuk semua tombol yang mengubah status order. Tombol yang tidak
 * berlaku di status sekarang tidak dirender sama sekali — bukan dinonaktifkan —
 * supaya orang tidak menghabiskan waktu menebak kenapa tombolnya mati.
 */
export function PanelAksiOrder({ order, sisi }: Props) {
  const [galat, setGalat] = useState<string | null>(null)
  const [mode, setMode] = useState<
    'diam' | 'bukti' | 'hasil' | 'revisi' | 'tolak' | 'ulasan' | 'sengketa'
  >('diam')

  const bukaSengketa = useBukaSengketa()
  const [kategori, setKategori] = useState<string>(KATEGORI[2].nilai)
  const [isiSengketa, setIsiSengketa] = useState('')

  const unggah = useUnggahBukti(order.code)
  const konfirmasi = useKonfirmasiBayar(order.code)
  const tolakBayar = useTolakBayar(order.code)
  const kirimHasil = useKirimHasil(order.code)
  const setujui = useSetujuiHasil(order.code)
  const revisi = useMintaRevisi(order.code)
  const batal = useBatalkanOrder(order.code)
  const ulasan = useBeriUlasan(order.code)

  const [nominal, setNominal] = useState(String(Math.max(order.price - order.amountPaid, 0)))
  const [bank, setBank] = useState('')
  const [pengirim, setPengirim] = useState('')
  const [berkas, setBerkas] = useState<File | null>(null)
  const [tautan, setTautan] = useState('')
  const [catatan, setCatatan] = useState('')
  const [alasan, setAlasan] = useState('')
  const [bintang, setBintang] = useState(5)
  const inputBerkas = useRef<HTMLInputElement>(null)

  function jalankan(fn: () => void) {
    setGalat(null)
    fn()
  }

  const salah = (e: unknown, cadangan: string) =>
    setGalat(e instanceof Error ? e.message : cadangan)

  const sibuk =
    unggah.isPending ||
    konfirmasi.isPending ||
    kirimHasil.isPending ||
    setujui.isPending ||
    revisi.isPending ||
    batal.isPending ||
    ulasan.isPending

  const sisa = Math.max(order.price - order.amountPaid, 0)

  return (
    <div className="flex flex-col gap-2.5">
      {galat && (
        <p
          role="alert"
          className="rounded-lg bg-red-500/10 px-3 py-2 text-[11.5px] leading-relaxed text-red-700 dark:text-red-400"
        >
          {galat}
        </p>
      )}

      {/* Order yang sedang disengketakan tidak menampilkan tombol apa pun
          selain jalur balasan. Tombol yang pasti ditolak server hanya
          menghasilkan galat yang membingungkan. */}
      {order.dibekukan && (
        <p className="flex items-start gap-1.5 rounded-lg bg-amber/10 px-3 py-2 text-[11.5px] leading-relaxed text-amber-teks">
          <AlertTriangle size={13} aria-hidden className="mt-[2px] shrink-0" />
          <span>
            Order ini sedang disengketakan. Semua tombol terkunci sampai admin memberi
            keputusan. Chat tetap bisa dipakai.
          </span>
        </p>
      )}

      {!order.dibekukan && (
        <>

      {/* ── Pelanggan: unggah bukti transfer ───────────────────────── */}
      {sisi === 'pelanggan' &&
        (order.status === 'menunggu_pembayaran' || order.status === 'menunggu_konfirmasi') && (
          <>
            {mode !== 'bukti' ? (
              <Button onClick={() => setMode('bukti')} disabled={sibuk}>
                <Upload size={14} aria-hidden />
                Unggah bukti transfer
              </Button>
            ) : (
              <div className="flex flex-col gap-2.5 rounded-xl border border-kaca-garis bg-kaca/60 p-3">
                <p className="text-[11.5px] leading-relaxed text-teks-kedua">
                  Transfer langsung ke rekening editor, lalu unggah buktinya di sini. Sisa
                  tagihan saat ini {formatRupiah(sisa)}.
                </p>

                <Input
                  label="Nominal"
                  inputMode="numeric"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Input
                    label="Bank pengirim"
                    placeholder="BCA"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                  />
                  <Input
                    label="Nama pengirim"
                    value={pengirim}
                    onChange={(e) => setPengirim(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <input
                    ref={inputBerkas}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setBerkas(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    onClick={() => inputBerkas.current?.click()}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-dashed border-kaca-garis text-[12px] text-teks-kedua"
                  >
                    <Upload size={13} aria-hidden />
                    {berkas ? berkas.name : 'Pilih foto bukti, maksimal 5 MB'}
                  </button>
                </div>

                <div className="flex gap-2">
                  <Button
                    ukuran="sm"
                    disabled={sibuk || !berkas}
                    onClick={() =>
                      jalankan(() =>
                        unggah.mutate(
                          {
                            amount: Number(nominal.replace(/\D/g, '')) || 0,
                            senderBank: bank.trim() || undefined,
                            senderName: pengirim.trim() || undefined,
                            berkas: berkas as File,
                          },
                          {
                            onSuccess: () => {
                              setMode('diam')
                              setBerkas(null)
                            },
                            onError: (e) => salah(e, 'Bukti gagal diunggah.'),
                          },
                        ),
                      )
                    }
                  >
                    {unggah.isPending ? 'Mengunggah…' : 'Kirim bukti'}
                  </Button>
                  <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                    Batal
                  </Button>
                </div>
              </div>
            )}

            {/* Batal hanya selama belum ada bukti. Setelah uang keluar, jalurnya
                percakapan atau sengketa. */}
            {order.status === 'menunggu_pembayaran' && order.amountPaid === 0 && (
              <Button
                varian="halus"
                ukuran="sm"
                disabled={sibuk}
                onClick={() =>
                  jalankan(() =>
                    batal.mutate(undefined, { onError: (e) => salah(e, 'Gagal membatalkan.') }),
                  )
                }
              >
                Batalkan order
              </Button>
            )}
          </>
        )}

      {/* ── Penyedia: konfirmasi / tolak pembayaran ────────────────── */}
      {sisi === 'penyedia' && order.status === 'menunggu_konfirmasi' && (
        <>
          <p className="rounded-lg bg-amber/10 px-3 py-2 text-[11.5px] leading-relaxed text-amber-teks">
            Buka mutasi rekening dulu. Tekan konfirmasi hanya kalau dananya memang sudah masuk.
          </p>

          {mode !== 'tolak' ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                className="flex-1"
                disabled={sibuk}
                onClick={() =>
                  jalankan(() =>
                    konfirmasi.mutate(undefined, {
                      onError: (e) => salah(e, 'Gagal mengonfirmasi.'),
                    }),
                  )
                }
              >
                <CheckCircle2 size={14} aria-hidden />
                {konfirmasi.isPending ? 'Memeriksa…' : 'Konfirmasi pembayaran'}
              </Button>
              <Button varian="halus" onClick={() => setMode('tolak')} disabled={sibuk}>
                Tolak
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Textarea
                label="Alasan penolakan"
                rows={2}
                placeholder="Dana belum masuk atau nominalnya beda"
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  varian="bahaya"
                  ukuran="sm"
                  disabled={sibuk || alasan.trim() === ''}
                  onClick={() =>
                    jalankan(() =>
                      tolakBayar.mutate(alasan.trim(), {
                        onSuccess: () => setMode('diam'),
                        onError: (e) => salah(e, 'Gagal menolak.'),
                      }),
                    )
                  }
                >
                  Tolak pembayaran
                </Button>
                <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                  Batal
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Penyedia: kirim hasil ──────────────────────────────────── */}
      {sisi === 'penyedia' &&
        (order.status === 'dikerjakan' || order.status === 'revisi') &&
        (mode !== 'hasil' ? (
          <Button onClick={() => setMode('hasil')} disabled={sibuk}>
            <Upload size={14} aria-hidden />
            Kirim hasil kerja
          </Button>
        ) : (
          <div className="flex flex-col gap-2.5 rounded-xl border border-kaca-garis bg-kaca/60 p-3">
            <Input
              label="Tautan hasil"
              placeholder="https://drive.google.com/…"
              value={tautan}
              onChange={(e) => setTautan(e.target.value)}
              petunjuk="Pastikan tautannya bisa dibuka pelanggan tanpa harus minta akses."
            />
            <Textarea
              label="Catatan"
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                ukuran="sm"
                disabled={sibuk || tautan.trim() === ''}
                onClick={() =>
                  jalankan(() =>
                    kirimHasil.mutate(
                      { fileUrl: tautan.trim(), note: catatan.trim() || undefined },
                      {
                        onSuccess: () => {
                          setMode('diam')
                          setTautan('')
                          setCatatan('')
                        },
                        onError: (e) => salah(e, 'Hasil gagal dikirim.'),
                      },
                    ),
                  )
                }
              >
                Kirim
              </Button>
              <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                Batal
              </Button>
            </div>
          </div>
        ))}

      {/* ── Pelanggan: setujui / minta revisi ──────────────────────── */}
      {sisi === 'pelanggan' && order.status === 'menunggu_tinjauan' && (
        <>
          {mode !== 'revisi' ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                className="flex-1"
                disabled={sibuk}
                onClick={() =>
                  jalankan(() =>
                    setujui.mutate(undefined, {
                      onError: (e) => salah(e, 'Gagal menyetujui.'),
                    }),
                  )
                }
              >
                <CheckCircle2 size={14} aria-hidden />
                Setujui hasil
              </Button>

              {order.revisionUsed < order.revisionLimit && (
                <Button varian="halus" onClick={() => setMode('revisi')} disabled={sibuk}>
                  <RefreshCw size={13} aria-hidden />
                  Minta revisi
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Textarea
                label="Apa yang perlu diperbaiki"
                rows={3}
                placeholder="Sebutkan bagian mana dan kapan kejadiannya."
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  ukuran="sm"
                  disabled={sibuk || alasan.trim() === ''}
                  onClick={() =>
                    jalankan(() =>
                      revisi.mutate(alasan.trim(), {
                        onSuccess: () => {
                          setMode('diam')
                          setAlasan('')
                        },
                        onError: (e) => salah(e, 'Gagal meminta revisi.'),
                      }),
                    )
                  }
                >
                  Kirim permintaan revisi
                </Button>
                <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                  Batal
                </Button>
              </div>
            </div>
          )}

          <p className="flex items-center gap-1.5 text-[10.5px] text-teks-samar">
            <Clock size={10} aria-hidden />
            Revisi terpakai {order.revisionUsed} dari {order.revisionLimit}.
          </p>
        </>
      )}

      {/* ── Pelanggan: ulasan setelah selesai ──────────────────────── */}
      {sisi === 'pelanggan' && order.status === 'selesai' && !order.review && (
        <>
          {mode !== 'ulasan' ? (
            <Button onClick={() => setMode('ulasan')} disabled={sibuk}>
              Beri penilaian
            </Button>
          ) : (
            <div className="flex flex-col gap-2.5 rounded-xl border border-kaca-garis bg-kaca/60 p-3">
              <div className="flex flex-col gap-1">
                <p className="text-[11.5px] font-semibold text-teks">Beri penilaian</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setBintang(n)}
                      aria-label={`${n} bintang`}
                      aria-pressed={bintang === n}
                      className={`mono h-9 w-9 rounded-lg border text-[13px] font-semibold ${
                        bintang >= n
                          ? 'border-amber/50 bg-amber/15 text-amber-teks'
                          : 'border-kaca-garis text-teks-samar'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <Textarea
                label="Catatan (opsional)"
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />

              <div className="flex gap-2">
                <Button
                  ukuran="sm"
                  disabled={sibuk}
                  onClick={() =>
                    jalankan(() =>
                      ulasan.mutate(
                        { rating: bintang, body: catatan.trim() || undefined },
                        {
                          onSuccess: () => setMode('diam'),
                          onError: (e) => salah(e, 'Ulasan gagal dikirim.'),
                        },
                      ),
                    )
                  }
                >
                  Kirim penilaian
                </Button>
                <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                  Batal
                </Button>
              </div>

              <p className="text-[10.5px] text-teks-samar">
                Ulasan bisa dikirim paling lambat 7 hari setelah order selesai.
              </p>
            </div>
          )}
        </>
      )}
        </>
      )}

      {/* ── Kedua sisi: sengketa ───────────────────────────────────── */}
      {!order.dibekukan && order.status !== 'dibatalkan' && order.status !== 'selesai' && (
        <div className="rounded-xl border border-kaca-garis p-3">
          {mode !== 'sengketa' ? (
            <button
              type="button"
              onClick={() => {
                setMode('sengketa')
                setGalat(null)
              }}
              className="inline-flex h-9 items-center gap-1.5 text-[11.5px] font-semibold text-teks-kedua underline underline-offset-2"
            >
              <AlertTriangle size={12} aria-hidden />
              Ada masalah dengan order ini
            </button>
          ) : (
            <div>
              <p className="text-[12px] font-semibold text-teks">Buka sengketa</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-teks-kedua">
                Order dibekukan sampai admin memutuskan: tidak bisa diselesaikan dan tidak
                bisa dibatalkan. Kalau mau berdamai, bicarakan di chat.
              </p>

              <label
                htmlFor="kategori-sengketa"
                className="mt-2 block text-[11px] font-semibold text-teks-kedua"
              >
                Kategori
              </label>
              <select
                id="kategori-sengketa"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-kaca-garis bg-kaca px-2.5 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
              >
                {KATEGORI.map((k) => (
                  <option key={k.nilai} value={k.nilai}>
                    {k.label}
                  </option>
                ))}
              </select>

              <label
                htmlFor="isi-sengketa"
                className="mt-2 block text-[11px] font-semibold text-teks-kedua"
              >
                Apa yang terjadi
              </label>
              <textarea
                id="isi-sengketa"
                value={isiSengketa}
                onChange={(e) => setIsiSengketa(e.target.value)}
                rows={3}
                placeholder="Tulis kejadiannya berurutan. Admin akan membaca ini saat memutuskan."
                className="mt-1 w-full rounded-lg border border-kaca-garis bg-kaca px-2.5 py-2 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
              />

              {galat && (
                <p role="alert" className="mt-1 text-[11px] text-red-700 dark:text-red-400">
                  {galat}
                </p>
              )}

              <div className="mt-2 flex gap-1.5">
                <Button
                  ukuran="sm"
                  onClick={() => {
                    if (isiSengketa.trim().length < 20) {
                      setGalat(
                        'Tulis minimal 20 karakter. Admin membaca ini sebagai dasar keputusan.',
                      )
                      return
                    }
                    setGalat(null)
                    bukaSengketa.mutate(
                      {
                        orderCode: order.code,
                        category: kategori,
                        body: isiSengketa.trim(),
                      },
                      {
                        onSuccess: () => {
                          setMode('diam')
                          setIsiSengketa('')
                        },
                        onError: (e) =>
                          setGalat(e instanceof Error ? e.message : 'Sengketa gagal dibuka.'),
                      },
                    )
                  }}
                  disabled={bukaSengketa.isPending}
                >
                  {bukaSengketa.isPending ? 'Mengirim…' : 'Buka sengketa'}
                </Button>
                <Button varian="halus" ukuran="sm" onClick={() => setMode('diam')}>
                  Batal
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Kedua sisi: status akhir ───────────────────────────────── */}
      {(order.status === 'selesai' || order.status === 'dibatalkan') && (
        <p className="flex items-center gap-1.5 rounded-lg bg-teks/[0.03] px-3 py-2 text-[11.5px] text-teks-kedua">
          {order.status === 'selesai' ? (
            <>
              <CheckCircle2 size={12} aria-hidden className="text-emerald-teks" />
              Order rampung. Kesepakatan dan hasilnya tersimpan.
            </>
          ) : (
            <>
              <XCircle size={12} aria-hidden className="text-teks-samar" />
              Order dibatalkan sebelum ada uang yang dikirim.
            </>
          )}
        </p>
      )}
    </div>
  )
}
