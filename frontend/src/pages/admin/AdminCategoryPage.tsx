import { useState } from 'react'
import { FolderTree, Plus } from 'lucide-react'
import { ShellSesi } from '@/components/layout/ShellSesi'
import { useKategori } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { FormKategoriBaru } from '@/features/admin/FormKategoriBaru'

export function AdminCategoryPage() {
  const { data = [], isLoading } = useKategori()
  const induk = data
  const [terbuka, setTerbuka] = useState<number | null>(null)
  const [bukaForm, setBukaForm] = useState(false)

  return (
    <ShellSesi judul="Kategori" hanya={['admin', 'super_admin']}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[12.5px] leading-relaxed text-teks-kedua">
            Kategori terdiri dari dua tingkat. Beranda cuma menampilkan yang induk.
          </p>
          <Button
            varian="kedua"
            ukuran="sm"
            onClick={() => setBukaForm((v) => !v)}
            aria-expanded={bukaForm}
          >
            <Plus size={13} aria-hidden />
            Kategori baru
          </Button>
        </div>

        {bukaForm && (
          <FormKategoriBaru
            induk={induk}
            onSelesai={() => setBukaForm(false)}
            onBatal={() => setBukaForm(false)}
          />
        )}

        {isLoading ? (
          <p className="py-6 text-center text-[12px] text-teks-samar" role="status">
            Memuat kategori…
          </p>
        ) : induk.length === 0 ? (
          <Card className="p-4">
            <p className="text-[12.5px] text-teks-kedua">
              Belum ada kategori. Tambahkan lewat formulir di atas.
            </p>
          </Card>
        ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {induk.map((k) => {
            const anak = k.children ?? []
            const buka = terbuka === k.id

            return (
              <Card key={k.id} className="overflow-hidden p-0">
                <button
                  type="button"
                  onClick={() => setTerbuka(buka ? null : k.id)}
                  aria-expanded={buka}
                  className="flex w-full items-center gap-2.5 p-3.5 text-left"
                >
                  <FolderTree size={14} aria-hidden className="shrink-0 text-utama dark:text-cyan" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-teks">
                      {k.name}
                    </span>
                    <span className="mono block text-[10px] text-teks-samar">
                      {k.slug} · {anak.length} subkategori
                    </span>
                  </span>
                  <Badge tone="sukses">tampil</Badge>
                </button>

                {buka && anak.length > 0 && (
                  <ul className="border-t border-kaca-garis bg-teks/[0.02] px-3.5 py-2">
                    {anak.map((a) => (
                      <li
                        key={a.id}
                        className="flex items-center gap-2 border-b border-kaca-garis py-1.5 text-[12px] last:border-0"
                      >
                        <span className="text-teks-samar">└</span>
                        <span className="min-w-0 flex-1 truncate text-teks-kedua">{a.name}</span>
                        <span className="mono text-[10px] text-teks-samar">{a.slug}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>
        )}
      </div>
    </ShellSesi>
  )
}
