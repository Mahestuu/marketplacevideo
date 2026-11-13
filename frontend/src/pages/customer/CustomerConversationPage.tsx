import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AlertTriangle, ArrowLeft, FileText, Info, Send } from 'lucide-react'
import type { BriefPayload } from '@/types'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { usePercakapanSatu, usePenawaran } from '@/lib/data'
import { useSesi } from '@/lib/sesi'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Avatar } from '@/components/ui/Avatar'
import { OfferCard } from '@/features/customer/OfferCard'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/cn'

const BATAS_TULIS = 2000

function BriefRingkas({ isi }: { isi: BriefPayload }) {
  const baris: [string, string][] = [
    ['platform', isi.platform ?? '-'],
    ['durasi target', isi.durasiTarget ?? '-'],
    ['gaya', isi.gaya ?? '-'],
    ['tenggat diinginkan', isi.tenggat ?? '-'],
  ]

  return (
    <div className="rounded-xl border border-purple/25 bg-purple/[0.06] p-3">
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.05em] text-purple-teks uppercase">
        <FileText size={11} aria-hidden />
        Brief dari pelanggan
      </p>
      <dl className="mono flex flex-col gap-1 text-[10.5px]">
        {baris.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3">
            <dt className="text-teks-samar">{k}</dt>
            <dd className="text-right text-teks">{v}</dd>
          </div>
        ))}
      </dl>
      {isi.catatan && (
        <p className="mt-2 text-[11px] leading-relaxed text-teks-kedua">{isi.catatan}</p>
      )}
      {isi.lampiranNama && (
        <p className="mono mt-1.5 text-[10px] text-teks-samar">lampiran: {isi.lampiranNama}</p>
      )}
    </div>
  )
}

export function CustomerConversationPage() {
  const { code } = useParams<{ code: string }>()
  const { pengguna } = useSesi()
  const { data: percakapan, isLoading, isError } = usePercakapanSatu(code)
  const { data: semuaPenawaran = [] } = usePenawaran()
  const [draf, setDraf] = useState('')

  if (isLoading) {
    return (
      <ShellSesi judul="Percakapan">
        <Card className="p-4">
          <p className="py-8 text-center text-[12px] text-teks-samar" role="status">
            Memuat percakapan…
          </p>
        </Card>
      </ShellSesi>
    )
  }

  if (isError || !percakapan) {
    return (
      <ShellSesi judul="Percakapan">
        <Card className="p-4">
          <EmptyState
            judul="Percakapan tidak ditemukan"
            keterangan={`Tidak ada percakapan dengan kode ${code ?? '-'}, atau percakapan ini bukan milik akun Anda.`}
            aksi={
              <Link
                to="/dashboard"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-kaca-garis px-3 text-[12px] font-semibold text-teks"
              >
                <ArrowLeft size={12} aria-hidden />
                Kembali ke dasbor
              </Link>
            }
          />
        </Card>
      </ShellSesi>
    )
  }

  const lawan =
    percakapan.customer?.id === pengguna?.id ? percakapan.provider : percakapan.customer
  const namaLawan = lawan?.name ?? 'Pengguna'
  const sisa = BATAS_TULIS - draf.length

  // Linimasa = pesan + penawaran milik percakapan ini, diurutkan waktu.
  const tawaranCv = semuaPenawaran.filter((o) => o.conversationCode === percakapan.code)
  const linimasa = [
    ...(percakapan.messages ?? []).map((m) => ({ kind: 'pesan' as const, at: m.createdAt, data: m })),
    ...tawaranCv.map((o) => ({ kind: 'penawaran' as const, at: o.createdAt, data: o })),
  ].sort((a, b) => a.at.localeCompare(b.at))

  return (
    <ShellSesi judul={`Percakapan ${percakapan.code}`}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <Link
          to="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 text-[11.5px] font-semibold text-teks-kedua transition-colors hover:text-teks"
        >
          <ArrowLeft size={12} aria-hidden />
          Dasbor
        </Link>

        <Card className="p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar name={namaLawan} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-teks">{namaLawan}</p>
              <p className="text-[10.5px] text-teks-samar">
                {percakapan.status === 'aktif' ? 'percakapan aktif' : 'percakapan ditutup'} ·{' '}
                {formatTanggal(percakapan.lastMessageAt ?? '')}
              </p>
            </div>
          </div>
        </Card>

        <div className="flex items-start gap-2 rounded-xl border border-cyan/25 bg-cyan/[0.06] p-2.5">
          <Info size={13} aria-hidden className="mt-0.5 shrink-0 text-cyan-teks" />
          <p className="text-[11px] leading-relaxed text-teks-kedua">
            Percakapan ini disimpan sebagai bukti. Kalau ada sengketa, isi di sini yang dibaca.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {linimasa.length === 0 && (
            <Card className="p-4">
              <EmptyState
                judul="Belum ada pesan"
                keterangan="Kirim pesan pertama untuk memulai. Brief dan penawaran akan tercatat di sini."
              />
            </Card>
          )}

          {linimasa.map((item) => {
            if (item.kind === 'penawaran') {
              const dariSaya = item.data.createdBy?.id === pengguna?.id
              return (
                <div key={item.data.id} className="flex flex-col gap-1">
                  <p className="text-[10px] text-teks-samar">
                    {dariSaya ? 'penawaran Anda' : `penawaran dari ${namaLawan}`} ·{' '}
                    {formatTanggal(item.data.createdAt)}
                  </p>
                  <OfferCard offer={item.data} />
                </div>
              )
            }

            const m = item.data

            if (m.type === 'sistem') {
              return (
                <p
                  key={m.id}
                  className="mono self-center rounded-full bg-teks/5 px-2.5 py-1 text-[10px] text-teks-samar"
                >
                  {m.body}
                </p>
              )
            }

            const dariSaya = m.senderId === pengguna?.id

            return (
              <div
                key={m.id}
                className={cn('flex flex-col gap-1', dariSaya ? 'items-end' : 'items-start')}
              >
                <div className={cn('w-full max-w-[85%]', dariSaya && 'max-w-[85%]')}>
                  {m.type === 'brief' && m.payload ? (
                    <BriefRingkas isi={m.payload} />
                  ) : (
                    <div
                      className={cn(
                        'rounded-xl px-3 py-2 text-[12px] leading-relaxed',
                        dariSaya
                          ? 'bg-utama text-white dark:bg-cyan/15 dark:text-teks'
                          : 'border border-kaca-garis bg-kaca/60 text-teks',
                      )}
                    >
                      {m.body}
                    </div>
                  )}
                  <p
                    className={cn(
                      'mono mt-0.5 text-[9.5px] text-teks-samar',
                      dariSaya && 'text-right',
                    )}
                  >
                    {formatTanggal(m.createdAt)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <Card className="sticky bottom-3 p-3">
          <label htmlFor="tulis-pesan" className="sr-only">
            Tulis pesan
          </label>
          <textarea
            id="tulis-pesan"
            value={draf}
            onChange={(e) => setDraf(e.target.value.slice(0, BATAS_TULIS))}
            rows={2}
            placeholder="Tulis pesan"
            className="w-full resize-none rounded-lg border border-kaca-garis bg-transparent p-2 text-[12px] text-teks placeholder:text-teks-samar focus:border-utama focus:outline-2 focus:outline-offset-2 focus:outline-utama dark:focus:border-cyan dark:focus:outline-cyan"
          />
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span
              className={cn(
                'mono text-[10px]',
                sisa < 100 ? 'text-amber-teks' : 'text-teks-samar',
              )}
            >
              {draf.length}/{BATAS_TULIS}
            </span>
            {/* GELOMBANG 4: pengiriman belum tersambung */}
            <button
              type="button"
              disabled
              aria-label="Kirim pesan, belum aktif"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-utama px-3.5 text-[11.5px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={11} aria-hidden />
              Kirim
            </button>
          </div>
        </Card>

        {/* Peringatan ini menyangkut apakah tombol di atas berfungsi. Bobotnya
            harus lebih besar dari catatan kaki, bukan lebih kecil. */}
        <div className="flex items-start gap-2 rounded-xl border border-amber/30 bg-amber/[0.07] p-2.5">
          <AlertTriangle size={13} aria-hidden className="mt-0.5 shrink-0 text-amber-teks" />
          <p className="text-[11px] leading-relaxed text-teks-kedua">
            <strong className="font-semibold text-teks">Pesan belum bisa dikirim.</strong>{' '}
            Pengiriman tersambung di Gelombang 4. Kotak di atas menerima ketikan tetapi tidak
            mengirim apa pun.
          </p>
        </div>
      </div>
    </ShellSesi>
  )
}
