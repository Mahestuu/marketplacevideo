/**
 * Klien API. Satu pintu untuk semua permintaan ke backend Laravel.
 *
 * Sesi memakai cookie Sanctum, bukan token Bearer. Karena itu setiap
 * permintaan tulis wajib membawa header X-XSRF-TOKEN yang dibaca dari cookie
 * yang dipasang /sanctum/csrf-cookie.
 */

/**
 * Default kosong: permintaan pergi ke host yang menyajikan halaman.
 *
 * Sebelumnya dipaku ke `http://localhost:8000`. Begitu halaman dibuka dari
 * `127.0.0.1:8000`, setiap permintaan jadi lintas-host: cookie CSRF yang
 * dipasang `localhost` tidak terbaca `document.cookie` di `127.0.0.1`, jadi
 * header X-XSRF-TOKEN tidak pernah terkirim dan setiap pendaftaran gagal
 * dengan "CSRF token mismatch". Kosong berarti origin ikut halaman — benar di
 * dev, benar juga saat disajikan dari domain lain.
 */
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function bacaCookie(nama: string): string | null {
  const baris = document.cookie.split('; ')
  for (const b of baris) {
    const [k, ...sisa] = b.split('=')
    if (k === nama) return decodeURIComponent(sisa.join('='))
  }
  return null
}

let csrfSiap = false

/** Dipanggil sekali sebelum permintaan tulis pertama, dan lagi bila token basi. */
export async function siapkanCsrf(paksa = false): Promise<void> {
  if (csrfSiap && !paksa) return
  await fetch(`${BASE}/sanctum/csrf-cookie`, { credentials: 'include' })
  csrfSiap = true
}

interface Opsi extends Omit<RequestInit, 'body'> {
  body?: unknown
  /** Lewati CSRF untuk endpoint yang memang tidak memerlukannya. */
  tanpaCsrf?: boolean
}

export async function api<T>(path: string, opsi: Opsi = {}): Promise<T> {
  const { body, tanpaCsrf, headers, ...sisa } = opsi
  const metode = (sisa.method ?? (body === undefined ? 'GET' : 'POST')).toUpperCase()

  if (metode !== 'GET' && metode !== 'HEAD' && !tanpaCsrf) {
    await siapkanCsrf()
  }

  const h: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string> | undefined),
  }

  // FormData dikirim apa adanya: browser yang menyusun boundary multipart.
  // JSON.stringify pada FormData menghasilkan "{}" dan seluruh berkas hilang
  // tanpa satu pun galat di sisi klien.
  const kirimBadan = (b: unknown): BodyInit | undefined => {
    if (b === undefined) return undefined
    if (b instanceof FormData) return b
    return JSON.stringify(b)
  }

  if (body !== undefined && !(body instanceof FormData)) {
    h['Content-Type'] = 'application/json'
  }

  if (metode !== 'GET' && metode !== 'HEAD') {
    const token = bacaCookie('XSRF-TOKEN')
    if (token) h['X-XSRF-TOKEN'] = token
  }

  const res = await fetch(`${BASE}${path}`, {
    ...sisa,
    method: metode,
    headers: h,
    credentials: 'include',
    body: kirimBadan(body),
  })

  // Token CSRF bisa basi setelah sesi berakhir (mis. keluar lalu masuk lagi).
  // Satu percobaan ulang dengan token segar lebih baik daripada galat 419.
  if (res.status === 419 && metode !== 'GET' && metode !== 'HEAD') {
    csrfSiap = false
    await siapkanCsrf(true)
    const tokenBaru = bacaCookie('XSRF-TOKEN')
    if (tokenBaru) h['X-XSRF-TOKEN'] = tokenBaru

    const ulang = await fetch(`${BASE}${path}`, {
      ...sisa,
      method: metode,
      headers: h,
      credentials: 'include',
      body: kirimBadan(body),
    })
    return olah(ulang)
  }

  return olah(res)
}

async function olah<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T

  const teks = await res.text()
  let data: unknown = {}
  try {
    data = teks ? JSON.parse(teks) : {}
  } catch {
    // Jawaban bukan JSON (mis. halaman galat HTML) — jangan sampai crash.
    data = { message: 'Server mengirim jawaban yang tidak dikenali.' }
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      (data as { message?: string }).message ?? 'Permintaan gagal.',
      (data as { errors?: Record<string, string[]> }).errors ?? {},
    )
  }

  return data as T
}

/** Jawaban paginasi Laravel: data + meta. */
export interface Berhalaman<T> {
  data: T[]
  meta?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

/** Ambil array dari jawaban yang mungkin berhalaman. */
export function isiArray<T>(jawaban: Berhalaman<T> | T[]): T[] {
  return Array.isArray(jawaban) ? jawaban : jawaban.data
}
