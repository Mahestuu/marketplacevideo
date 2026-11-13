import { useState } from 'react'
import { FolderTree, Plus } from 'lucide-react'
import { currentAdmin, mockCategories } from '@/mocks'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export function AdminCategoryPage() {
  const induk = mockCategories.filter((c) => c.level === 'induk')
  const [terbuka, setTerbuka] = useState<string | null>(induk[0]?.id ?? null)

  return (
    <AppShell peran={currentAdmin.role} judul="Kategori" user={currentAdmin}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[12.5px] leading-relaxed text-teks-kedua">
            Kategori dua tingkat. Yang dipakai di beranda hanya tingkat induk.
          </p>
          {/* GELOMBANG 5: form kategori belum tersambung */}
          <Button varian="kedua" ukuran="sm" disabled aria-label="Tambah kategori, belum aktif">
            <Plus size={13} aria-hidden />
            Kategori baru
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {induk.map((k) => {
            const anak = mockCategories.filter((c) => c.parentId === k.id)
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
                  <Badge tone={k.isActive ? 'sukses' : 'netral'}>
                    {k.isActive ? 'tampil' : 'sembunyi'}
                  </Badge>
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
      </div>
    </AppShell>
  )
}
