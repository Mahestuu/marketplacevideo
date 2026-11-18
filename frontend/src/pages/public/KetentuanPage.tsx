import { Link } from 'react-router'
import { Anchor, Banknote, FileCheck2, Gavel, RefreshCw, ShieldCheck, Star } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { appName, supportEmail } from '@/config/app'

/**
 * Ketentuan layanan.
 *
 * Isinya bukan teks hukum tempelan — setiap butir di sini adalah aturan yang
 * benar-benar ditegakkan kode: penawaran 7 hari, revisi dihitung saat diminta,
 * ulasan 7 hari setelah selesai, auto-selesai 14 hari, sengketa membekukan
 * order. Kalau aturan berubah di backend, halaman ini ikut berubah. Halaman
 * ketentuan yang tidak cocok dengan perilaku situs lebih buruk daripada tidak
 * ada halaman ketentuan.
 */

interface Bagian {
  id: string
  judul: string
  Ikon: typeof Anchor
  butir: string[]
}

const BAGIAN: Bagian[] = [
  {
    id: 'peran',
    judul: 'Peran platform',
    Ikon: ShieldCheck,
    butir: [
      `${appName} mempertemukan orang yang butuh video dengan editor yang mengerjakannya. Platform tidak mempekerjakan editor dan tidak memproduksi video.`,
      'Platform tidak menahan uang Anda. Tidak ada escrow, tidak ada saldo, tidak ada dompet digital. Pembayaran mengalir langsung dari pelanggan ke rekening editor.',
      'Yang dijaga platform adalah jejaknya: penawaran tertulis, percakapan, bukti transfer, penyerahan hasil, dan riwayat status order. Jejak inilah yang dipakai bila terjadi sengketa.',
      'Setiap kesepakatan mengikat dua pihak yang membuatnya. Platform bukan pihak dalam kesepakatan itu.',
    ],
  },
  {
    id: 'verifikasi',
    judul: 'Verifikasi editor',
    Ikon: FileCheck2,
    butir: [
      'Editor boleh memasang layanan dan portofolio tanpa menunggu verifikasi. Karya dan jasanya tetap tampil di katalog, dengan lencana abu-abu yang menyatakan status sebenarnya.',
      'Verifikasi adalah syarat untuk mengirim penawaran — yaitu berkomitmen pada harga dan tenggat — bukan syarat untuk mengobrol atau memasang karya.',
      'Verifikasi diperiksa ulang setiap kali penawaran diterima. Editor yang statusnya dicabut tidak bisa membentuk order baru dari penawaran lama.',
      'Verifikasi bukan jaminan hasil kerja. Ia pernyataan bahwa identitas dan rekam jejak editor sudah diperiksa admin.',
    ],
  },
  {
    id: 'penawaran',
    judul: 'Penawaran dan harga',
    Ikon: Anchor,
    butir: [
      'Harga tidak dipatok di halaman layanan. Angka di halaman layanan adalah harga pembuka, bukan harga final. Harga final lahir dari penawaran tertulis di dalam percakapan.',
      'Penawaran memuat nominal, jumlah hari kerja, jumlah revisi, dan rincian cakupan. Semua itu tersimpan sebagai salinan tetap saat order terbentuk dan tidak berubah setelahnya.',
      'Penawaran berlaku 7 hari. Setelah lewat, penawaran tidak bisa diterima dan ditandai kedaluwarsa. Barisnya tidak dihapus karena riwayat harga yang pernah ditawarkan adalah bagian dari rekam jejak.',
      'Mengirim penawaran baru di percakapan yang sama menggantikan penawaran yang masih terbuka. Penawaran lama ditandai "digantikan", bukan dihapus, dan rantai penggantiannya tercatat.',
      'Satu penawaran menghasilkan satu order. Menerima penawaran yang sama dua kali tidak membentuk dua order.',
      'Pekerjaan di luar cakupan penawaran semestinya dibuat sebagai order baru, bukan ditambahkan diam-diam ke order yang sedang berjalan.',
    ],
  },
  {
    id: 'pembayaran',
    judul: 'Pembayaran',
    Ikon: Banknote,
    butir: [
      'Pelanggan mentransfer langsung ke rekening editor, lalu mengunggah bukti transfer di halaman order. Bukti memuat nominal, bank pengirim, dan nama pengirim.',
      'Bukti transfer disimpan di penyimpanan privat. Hanya pelanggan, editor, dan admin yang bisa membukanya. Berkasnya tidak pernah punya alamat publik.',
      'Editor memeriksa mutasi rekeningnya sendiri lalu menekan konfirmasi. Konfirmasi adalah pernyataan editor bahwa dana benar-benar masuk — bukan pernyataan platform.',
      'Order masuk tahap pengerjaan hanya setelah total pembayaran terkonfirmasi menutup harga penawaran. Transfer terpecah diperbolehkan: unggahan berikutnya menambah, bukan menimpa.',
      'Editor boleh menolak pembayaran dengan alasan tertulis. Order kembali ke tahap menunggu pembayaran dan bukti yang ditolak tidak ikut terhitung.',
      'Tenggat pengerjaan dihitung dari saat pembayaran dikonfirmasi, bukan dari saat penawaran diterima. Uang yang telat masuk tidak memakan waktu kerja editor.',
      'Pelanggan hanya bisa membatalkan order selama belum ada bukti transfer diunggah. Setelah uang keluar, jalurnya percakapan atau sengketa — bukan tombol batal.',
    ],
  },
  {
    id: 'revisi',
    judul: 'Penyerahan hasil dan revisi',
    Ikon: RefreshCw,
    butir: [
      'Editor mengirim hasil sebagai tautan yang bisa dibuka pelanggan tanpa meminta izin akses. Setiap pengiriman punya nomor versi yang naik dan tidak pernah dipakai ulang.',
      'Jumlah revisi dibatasi oleh penawaran yang disepakati. Hitungannya naik saat pelanggan meminta revisi, bukan saat editor mengirim ulang — yang dibatasi adalah berapa kali pelanggan boleh meminta.',
      'Setiap permintaan revisi wajib menyebutkan apa yang perlu diperbaiki. Permintaan tanpa alasan tidak bisa dikirim.',
      'Tenggat bergeser setiap kali revisi diminta. Tanpa ini, order tampil terlambat karena prosedur yang sah, dan penanda terlambat kehilangan arti.',
      'Pelanggan menyetujui hasil untuk menutup order. Persetujuan mengisi tanggal selesai, dan tanggal itulah yang dipakai untuk batas waktu ulasan serta sengketa.',
      'Order yang tertahan di tahap menunggu tinjauan selama 14 hari tanpa tanggapan pelanggan akan selesai otomatis. Perubahannya tercatat sebagai tindakan sistem, bukan tindakan senyap.',
    ],
  },
  {
    id: 'sengketa',
    judul: 'Sengketa',
    Ikon: Gavel,
    butir: [
      'Sengketa bisa diajukan atas order yang sedang berjalan maupun yang sudah selesai. Untuk order selesai, batasnya 7 hari sejak tanggal selesai.',
      'Sengketa membekukan order — statusnya berhenti bergerak sampai admin memutuskan. Percakapan tetap terbuka; yang dibekukan adalah transaksi, bukan komunikasi.',
      'Admin memutuskan berdasarkan jejak yang tersimpan: penawaran, percakapan, bukti transfer, riwayat penyerahan, dan riwayat status. Karena itu semua jejak itu tidak bisa dihapus oleh pihak mana pun.',
      'Keputusan admin bisa memenangkan pelanggan, memenangkan editor, atau meminta keduanya menyelesaikan sendiri. Keputusan ditulis beserta alasannya dan tidak bisa diubah tanpa jejak audit baru.',
      'Order yang dimenangkan pelanggan tidak dihitung sebagai pendapatan editor. Angka pendapatan hanya menghitung pembayaran terkonfirmasi pada order yang tidak batal dan tidak dimenangkan pelanggan.',
      'Platform tidak bisa mengembalikan uang. Platform tidak pernah memegang uang. Yang bisa dilakukan platform adalah mencatat siapa berutang apa kepada siapa, dan menangguhkan akun yang terbukti menyalahgunakan kepercayaan.',
    ],
  },
  {
    id: 'ulasan',
    judul: 'Ulasan dan peringkat',
    Ikon: Star,
    butir: [
      'Hanya pelanggan yang ordernya selesai yang bisa memberi ulasan, dan hanya dalam 7 hari sejak tanggal selesai. Satu order memberi satu ulasan.',
      'Ulasan tidak bisa diubah setelah dikirim. Yang bisa dilakukan editor adalah membalas sekali, dan balasan itu tampil di bawah ulasan.',
      'Peringkat di profil editor dihitung ulang dari seluruh ulasan yang ada, bukan ditambah ke angka lama. Ulasan yang dihapus admin karena melanggar aturan ikut mengubah peringkat.',
      'Editor yang belum punya ulasan menampilkan lencana "Baru", bukan bintang nol. Belum ada bukti bukan berarti buruk.',
    ],
  },
  {
    id: 'data',
    judul: 'Data dan penyimpanan',
    Ikon: ShieldCheck,
    butir: [
      'Percakapan disimpan sebagai bukti. Platform tidak memblokir nomor telepon atau tautan luar di dalam chat — memblokir hanya membuat orang pindah ke saluran lain, dan percakapan yang pindah menghilangkan satu-satunya bukti yang dimiliki platform bila terjadi sengketa.',
      'Percakapan tanpa pesan selama 60 hari dan tanpa order aktif diarsipkan. Arsip bukan kunci: pesan baru dari pihak mana pun membukanya kembali.',
      'Rekening bank editor dikunci selama ada order aktif. Alasannya sederhana: order berjalan dengan rekening yang berpindah-pindah tidak bisa dipakai sebagai bukti pembayaran.',
      'Berkas yang diunggah — foto profil, sampul karya, bukti transfer — disimpan di server. Bukti transfer dan berkas sengketa berada di penyimpanan privat, bukan di folder yang bisa diakses lewat tautan.',
      `Permintaan terkait data pribadi bisa dikirim ke ${supportEmail}.`,
    ],
  },
  {
    id: 'larangan',
    judul: 'Yang tidak boleh dilakukan',
    Ikon: Gavel,
    butir: [
      'Mengunggah karya orang lain sebagai portofolio sendiri. Portofolio adalah dasar seluruh kepercayaan di situs ini; memalsukannya merusak satu-satunya hal yang membuat editor baru bisa dipercaya.',
      'Mengunggah bukti transfer yang bukan milik sendiri, atau mengubah nominal bukti sebelum diunggah.',
      'Mengirim penawaran lalu menaikkan harga setelah order terbentuk. Harga yang disepakati adalah salinan tetap; mengubahnya sama dengan mengubah kesepakatan tanpa persetujuan.',
      'Meminta pelanggan membayar di luar order yang tercatat, lalu mengerjakan pekerjaan yang tidak punya jejak di platform. Pekerjaan seperti itu tidak bisa disengketakan dan tidak dilindungi apa pun.',
      'Membuat beberapa akun untuk mengelabui ulasan, verifikasi, atau batas penawaran.',
    ],
  },
  {
    id: 'penangguhan',
    judul: 'Penangguhan akun',
    Ikon: ShieldCheck,
    butir: [
      'Penangguhan dilakukan sebagai satu tindakan utuh: layanan disembunyikan, order yang berjalan dibekukan, dan alasan penangguhan ditulis di jejak audit.',
      'Akun ditangguhkan bisa membaca tapi tidak bisa bertindak. Order yang sudah berjalan diselesaikan lewat sengketa, bukan ditinggalkan.',
      'Penangguhan bukan penghapusan. Riwayat order, percakapan, dan ulasan tetap ada karena pihak lain dalam transaksi itu masih membutuhkannya sebagai bukti.',
    ],
  },
]

export function KetentuanPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-10 max-w-2xl">
        <p className="mono text-[10.5px] tracking-[0.14em] text-teks-samar uppercase">
          Berlaku sejak 18 November 2026
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-teks md:text-3xl">
          Ketentuan layanan
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-pretty text-teks-kedua">
          Aturan di halaman ini bukan tempelan. Setiap butirnya adalah perilaku yang benar-benar
          ditegakkan situs — batas waktu, hitungan revisi, dan pembekuan order berjalan persis
          seperti yang tertulis di sini.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
        {/* Daftar isi menempel di layar lebar. Di ponsel ia jadi daftar biasa di
            atas — daftar isi yang butuh digulir sendiri di layar sempit tidak
            berguna. */}
        <nav aria-label="Daftar isi" className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.05em] text-teks-samar uppercase">
            Isi
          </p>
          <ol className="flex flex-col gap-0.5">
            {BAGIAN.map((b, i) => (
              <li key={b.id}>
                {/* Grid dua kolom, bukan flex: judul panjang yang membungkus
                    harus turun rata di kolom teks, bukan jatuh di bawah angka.
                    Di 320px beberapa judul memang membungkus. */}
                <a
                  href={`#${b.id}`}
                  className="mono grid grid-cols-[1.6rem_minmax(0,1fr)] items-baseline gap-x-2 rounded-md px-1.5 py-1 text-[11.5px] text-teks-kedua transition-colors hover:bg-teks/5 hover:text-teks"
                >
                  <span className="text-[10px] text-teks-samar tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-pretty">{b.judul}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-4">
          {BAGIAN.map((b, i) => (
            <Card key={b.id} id={b.id} className="scroll-mt-6 p-4 sm:p-5">
              <h2 className="flex items-start gap-2 text-[15px] font-bold text-teks">
                {/* Ikon menempel ke baris pertama judul. Dengan `items-center`
                    ia menggantung di tengah tinggi blok saat judul membungkus. */}
                <b.Ikon size={14} aria-hidden className="mt-[3px] shrink-0 text-utama-teks" />
                <span className="mono mt-[3px] text-[11px] font-normal text-teks-samar">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-pretty">{b.judul}</span>
              </h2>

              <ul className="mt-3 flex flex-col gap-2.5">
                {b.butir.map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <span
                      aria-hidden
                      className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-teks-samar"
                    />
                    <p className="text-[13.5px] leading-relaxed text-pretty text-teks-kedua">
                      {t}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          ))}

          <Card className="p-4 sm:p-5">
            <h2 className="text-[15px] font-bold text-teks">Pertanyaan</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-teks-kedua">
              Kalau ada bagian yang belum jelas, atau Anda menemukan perilaku situs yang tidak
              sesuai dengan halaman ini, tulis ke{' '}
              <a href={`mailto:${supportEmail}`} className="font-semibold text-utama-teks underline">
                {supportEmail}
              </a>
              . Perbedaan antara ketentuan dan perilaku nyata dianggap cacat situs, bukan tafsir.
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-teks-samar">
              Lihat juga{' '}
              <Link to="/privasi" className="font-semibold text-utama-teks underline">
                kebijakan privasi
              </Link>{' '}
              dan{' '}
              <Link to="/kategori" className="font-semibold text-utama-teks underline">
                cara memilih editor
              </Link>
              .
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
