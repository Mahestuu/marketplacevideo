import { useState } from 'react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { Card } from '@/components/ui/Card'
import { usePengaturan, useUbahPengaturan, useAudit } from '@/lib/useAdmin'

/**
 * Pengaturan platform dan jejak audit.
 *
 * Keduanya di satu halaman karena keduanya menjawab pertanyaan yang sama:
 * "siapa mengubah apa". Pengaturan tanpa audit berarti nilai yang berubah
 * tanpa jejak; audit tanpa pengaturan berarti tidak ada yang bisa diubah.
 */
export function AdminSettingsPage() {
  const { data: baris = [], isLoading } = usePengaturan()
  const { data: audit = [] } = useAudit()
  const ubah = useUbahPengaturan()

  const [sunting, setSunting] = useState<Record<string, string>>({})
  const [galat, setGalat] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)

  const simpan = (key: string) => {
    const nilai = sunting[key]
    if (nilai === undefined) return
    setGalat(null)
    ubah.mutate(
      { key, value: nilai },
      {
        onSuccess: () => {
          setPesan(`${key} disimpan.`)
          setSunting((s) => {
            const salinan = { ...s }
            delete salinan[key]
            return salinan
          })
        },
        onError: (e) => setGalat(e instanceof Error ? e.message : 'Pengaturan gagal disimpan.'),
      },
    )
  }

  return (
    <ShellSesi judul="Pengaturan" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-teks-kedua">
          Tiap perubahan tercatat di audit: siapa yang mengubah, kapan, dan dari nilai apa ke
          nilai apa. Tanpa catatan itu, perubahan nilai tidak bisa dipertanggungjawabkan saat
          sengketa diperiksa.
        </p>

        {pesan && (
          <p role="status" className="text-[11.5px] text-emerald-700 dark:text-emerald-400">
            {pesan}
          </p>
        )}
        {galat && (
          <p role="alert" className="text-[11.5px] text-red-700 dark:text-red-400">
            {galat}
          </p>
        )}

        <Card className="p-4">
          <h2 className="mb-3 text-[13px] font-semibold text-teks">Nilai platform</h2>

          {isLoading ? (
            <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
              Memuat pengaturan…
            </p>
          ) : baris.length === 0 ? (
            <p className="py-4 text-[12px] text-teks-kedua">
              Belum ada pengaturan yang disimpan. Nilai bawaan tetap dipakai sampai baris pertama dibuat.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-kaca-garis">
              {baris.map((b) => {
                const nilai = sunting[b.key] ?? b.value ?? ''
                const berubah = sunting[b.key] !== undefined && sunting[b.key] !== b.value

                return (
                  <li key={b.key} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`set-${b.key}`} className="text-[12px] font-semibold text-teks">
                        {b.label ?? b.key}
                      </label>
                      <p className="mono text-[10.5px] text-teks-samar">
                        {b.key} · {b.type}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          id={`set-${b.key}`}
                          type={b.type === 'integer' ? 'number' : 'text'}
                          value={nilai}
                          onChange={(e) => setSunting((s) => ({ ...s, [b.key]: e.target.value }))}
                          className="mono min-h-10 min-w-0 flex-1 rounded-lg border border-kaca-garis bg-kaca px-2.5 text-[12px] text-teks outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama"
                        />
                        <button
                          type="button"
                          onClick={() => simpan(b.key)}
                          disabled={!berubah || ubah.isPending}
                          className="inline-flex h-10 items-center rounded-lg bg-utama px-3 text-[11px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cyan dark:text-slate-950"
                        >
                          {ubah.isPending && berubah ? 'Menyimpan…' : 'Simpan'}
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-[13px] font-semibold text-teks">Jejak audit terakhir</h2>

          {audit.length === 0 ? (
            <p className="py-4 text-[12px] text-teks-kedua">
              Belum ada tindakan yang tercatat. Verifikasi, keputusan sengketa, dan penangguhan
              muncul di sini.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-kaca-garis">
              {audit.slice(0, 40).map((a) => (
                <li key={a.id} className="flex items-start gap-2 py-2 first:pt-0">
                  <span className="mono shrink-0 rounded-md bg-teks/8 px-1.5 py-0.5 text-[10px] font-semibold text-teks-kedua">
                    {a.action}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] text-teks">
                      {a.actorName ?? 'sistem'}
                      {typeof a.meta?.alasan === 'string' ? ` — ${a.meta.alasan}` : ''}
                    </p>
                    <p className="mono text-[10px] text-teks-samar">{a.createdAt}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </ShellSesi>
  )
}
