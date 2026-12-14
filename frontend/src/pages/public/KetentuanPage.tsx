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
    judul: 'Apa yang EVICOMP lakukan',
    Ikon: ShieldCheck,
    butir: [
      `${appName} cuma mempertemukan dua orang: yang butuh video dan yang bisa mengerjakannya. Kami tidak mempekerjakan editor dan tidak membuat video.`,
      'Kami tidak memegang uang Anda. Tidak ada escrow, tidak ada saldo, tidak ada dompet digital. Transfer berjalan langsung dari pelanggan ke rekening editor.',
      'Yang tersimpan di server kami: penawaran tertulis, percakapan, bukti transfer, kiriman hasil, dan riwayat status order. Ini yang dibuka kalau ada sengketa.',
      'Kesepakatan mengikat pelanggan dan editor yang membuatnya. Kami bukan pihak di dalamnya.',
    ],
  },
  {
    id: 'verifikasi',
    judul: 'Status verifikasi editor',
    Ikon: FileCheck2,
    butir: [
      'Editor boleh memasang karya dan layanan kapan saja, tanpa menunggu verifikasi. Lencana abu-abu menunjukkan status yang sebenarnya.',
      'Verifikasi baru diperlukan saat editor mengirim penawaran, karena penawaran berarti mengikat harga dan tenggat. Untuk chat dan memasang karya, belum perlu.',
      'Status dicek ulang tiap kali sebuah penawaran diterima. Editor yang verifikasinya dicabut tidak bisa membentuk order baru dari penawaran lamanya.',
      'Verifikasi bukan jaminan hasil kerja. Ia hanya catatan bahwa identitas dan rekam jejak editor sudah diperiksa admin.',
    ],
  },
  {
    id: 'penawaran',
    judul: 'Penawaran dan harga',
    Ikon: Anchor,
    butir: [
      'Angka di halaman layanan cuma harga pembuka. Harga yang berlaku lahir dari penawaran tertulis di percakapan.',
      'Isi penawaran: nominal, jumlah hari kerja, jumlah revisi, dan rincian cakupan. Salinannya dikunci saat order terbentuk dan tidak berubah sesudahnya.',
      'Penawaran berlaku 7 hari. Lewat dari itu, penawaran kedaluwarsa dan tidak bisa diterima. Barisnya tetap disimpan karena riwayat harga termasuk rekam jejak.',
      'Penawaran baru di percakapan yang sama menggantikan yang masih terbuka. Yang lama ditandai "digantikan", tidak dihapus, dan urutannya tetap terlihat.',
      'Satu penawaran berbuah satu order. Menerima dua kali tidak melahirkan order kedua.',
      'Permintaan di luar cakupan sebaiknya jadi order baru, bukan diselipkan ke order yang sedang jalan.',
    ],
  },
  {
    id: 'pembayaran',
    judul: 'Pembayaran',
    Ikon: Banknote,
    butir: [
      'Pelanggan transfer langsung ke rekening editor, lalu mengunggah bukti di halaman order: nominal, bank pengirim, nama pengirim.',
      'Bukti transfer masuk penyimpanan privat. Yang bisa membukanya cuma pelanggan, editor, dan admin. Tidak ada tautan publik untuk berkas ini.',
      'Editor mencocokkan sendiri dengan mutasi rekeningnya, lalu menekan konfirmasi. Konfirmasi adalah pernyataan editor, bukan pernyataan kami.',
      'Pengerjaan dimulai setelah total pembayaran terkonfirmasi menutup harga penawaran. Transfer bisa dicicil: unggahan berikutnya menambah, bukan menimpa.',
      'Editor boleh menolak pembayaran asal menulis alasannya. Order kembali menunggu pembayaran, dan bukti yang ditolak tidak dihitung.',
      'Tenggat dihitung dari pembayaran yang dikonfirmasi, bukan dari penawaran yang disetujui. Uang yang telat masuk tidak memakan waktu editor.',
      'Order hanya bisa dibatalkan pelanggan selama belum ada bukti transfer yang diunggah. Sesudah uang keluar, jalurnya percakapan atau sengketa.',
    ],
  },
  {
    id: 'revisi',
    judul: 'Penyerahan hasil dan revisi',
    Ikon: RefreshCw,
    butir: [
      'Hasil dikirim sebagai tautan yang bisa dibuka pelanggan tanpa minta izin akses. Tiap kiriman punya nomor versi yang naik dan tidak pernah dipakai ulang.',
      'Jumlah revisi mengikuti penawaran. Penghitungnya bertambah saat pelanggan meminta revisi, bukan saat editor mengirim ulang. Yang dibatasi adalah permintaan pelanggan.',
      'Permintaan revisi harus menyebut apa yang perlu diperbaiki. Tanpa keterangan, permintaan tidak bisa dikirim.',
      'Setiap revisi menggeser tenggat. Kalau tidak, order tampak terlambat hanya karena prosedur yang sah, dan penanda terlambat jadi tidak berarti.',
      'Pelanggan menutup order dengan menyetujui hasil. Persetujuan mengisi tanggal selesai, dan tanggal itu yang dipakai untuk batas ulasan serta sengketa.',
      'Order yang diam di tahap menunggu tinjauan selama 14 hari tanpa tanggapan pelanggan ditutup otomatis oleh sistem. Perubahannya tercatat sebagai tindakan sistem.',
    ],
  },
  {
    id: 'sengketa',
    judul: 'Sengketa',
    Ikon: Gavel,
    butir: [
      'Sengketa bisa dibuka untuk order yang masih berjalan atau yang sudah selesai. Untuk yang sudah selesai, batasnya 7 hari sejak tanggal selesai.',
      'Sengketa menghentikan transaksi: status order beku sampai admin memutuskan. Percakapan tidak ikut beku.',
      'Admin memutuskan dari jejak yang ada: penawaran, percakapan, bukti transfer, riwayat kiriman, riwayat status. Karena itu tidak ada pihak yang bisa menghapus jejak itu.',
      'Putusan bisa memihak pelanggan, memihak editor, atau meminta keduanya berdamai sendiri. Putusan ditulis dengan alasan, dan setiap perubahannya meninggalkan jejak audit baru.',
      'Order yang dimenangkan pelanggan tidak masuk hitungan pendapatan editor. Pendapatan hanya menghitung pembayaran terkonfirmasi pada order yang tidak batal dan tidak dimenangkan pelanggan.',
      'Kami tidak bisa mengembalikan uang karena tidak pernah memegangnya. Yang bisa kami lakukan: mencatat siapa berutang apa, dan menangguhkan akun yang terbukti menyalahgunakan kepercayaan.',
    ],
  },
  {
    id: 'ulasan',
    judul: 'Ulasan dan peringkat',
    Ikon: Star,
    butir: [
      'Ulasan hanya dari pelanggan yang ordernya selesai, dan hanya dalam 7 hari sejak tanggal selesai. Satu order, satu ulasan.',
      'Ulasan tidak bisa disunting setelah dikirim. Editor hanya bisa membalas satu kali, dan balasannya tampil di bawah ulasan.',
      'Peringkat di profil dihitung ulang dari semua ulasan yang ada, bukan ditambahkan ke angka sebelumnya. Ulasan yang dihapus admin karena melanggar aturan ikut mengubah peringkat.',
      'Editor tanpa ulasan menampilkan lencana "Baru", bukan nol bintang. Belum ada bukti bukan berarti buruk.',
    ],
  },
  {
    id: 'data',
    judul: 'Data dan penyimpanan',
    Ikon: ShieldCheck,
    butir: [
      'Percakapan disimpan sebagai bukti. Kami tidak memblokir nomor telepon atau tautan luar di chat: memblokir cuma memindahkan orang ke saluran lain, dan percakapan yang pindah menghapus satu-satunya bukti saat sengketa.',
      'Percakapan yang menganggur 60 hari tanpa order aktif diarsipkan. Arsip bukan gembok: pesan baru dari siapa pun membukanya lagi.',
      'Rekening bank editor tidak bisa diubah selama ada order aktif, karena order berjalan dengan rekening yang berpindah tidak bisa dipakai sebagai bukti pembayaran.',
      'Berkas unggahan (foto profil, sampul karya, bukti transfer) disimpan di server. Bukti transfer dan lampiran sengketa ada di penyimpanan privat, tidak di folder yang bisa dibuka lewat tautan.',
      `Permintaan soal data pribadi kirim ke ${supportEmail}.`,
    ],
  },
  {
    id: 'larangan',
    judul: 'Yang tidak boleh dilakukan',
    Ikon: Gavel,
    butir: [
      'Mengunggah karya orang lain sebagai portofolio sendiri. Portofolio adalah dasar kepercayaan di situs ini; memalsukannya merusak satu-satunya alasan editor baru bisa dipercaya.',
      'Mengunggah bukti transfer milik orang lain, atau mengubah nominalnya sebelum diunggah.',
      'Menaikkan harga setelah order terbentuk. Harga yang disepakati adalah salinan tetap; mengubahnya sama dengan mengubah kesepakatan tanpa persetujuan.',
      'Meminta pembayaran di luar order lalu mengerjakan pekerjaan yang tidak tercatat. Pekerjaan begitu tidak bisa disengketakan dan tidak dilindungi apa pun.',
      'Membuat beberapa akun untuk mengelabui ulasan, verifikasi, atau batas penawaran.',
    ],
  },
  {
    id: 'penangguhan',
    judul: 'Penangguhan akun',
    Ikon: ShieldCheck,
    butir: [
      'Penangguhan dijalankan sekaligus: layanan disembunyikan, order berjalan dibekukan, dan alasannya ditulis di jejak audit.',
      'Akun yang ditangguhkan masih bisa membaca, tapi tidak bisa bertindak. Order yang sudah berjalan diselesaikan lewat sengketa, bukan ditinggalkan.',
      'Penangguhan bukan penghapusan. Riwayat order, percakapan, dan ulasan tetap ada karena pihak lain di transaksi itu masih memerlukannya sebagai bukti.',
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
          Setiap butir di halaman ini adalah aturan yang berjalan di kode: penawaran 7 hari,
          revisi dihitung saat diminta, ulasan 7 hari setelah selesai, auto-selesai 14 hari,
          sengketa membekukan order. Kalau aturan di backend berubah, halaman ini ikut diubah.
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
              Ada bagian yang belum jelas, atau perilaku situs tidak cocok dengan halaman ini.
              Tulis ke{' '}
              <a href={`mailto:${supportEmail}`} className="font-semibold text-utama-teks underline">
                {supportEmail}
              </a>
              . Kalau ketentuan dan perilaku nyata berbeda, itu cacat situs, bukan soal tafsir.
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
