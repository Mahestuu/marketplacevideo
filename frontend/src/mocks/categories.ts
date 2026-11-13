import type { Category } from '@/types'

/** Lima induk, dua tingkat. Anak ditandai parentId. */
export const mockCategories: Category[] = [
  // induk
  { id: 'c-iklan', parentId: null, level: 'induk', name: 'Iklan & Promosi', slug: 'iklan-promosi', icon: 'Megaphone', sort: 1, isActive: true },
  { id: 'c-animasi', parentId: null, level: 'induk', name: 'Animasi', slug: 'animasi', icon: 'Sparkles', sort: 2, isActive: true },
  { id: 'c-sosial', parentId: null, level: 'induk', name: 'Konten Sosial', slug: 'konten-sosial', icon: 'Smartphone', sort: 3, isActive: true },
  { id: 'c-editing', parentId: null, level: 'induk', name: 'Editing', slug: 'editing', icon: 'Scissors', sort: 4, isActive: true },
  { id: 'c-undangan', parentId: null, level: 'induk', name: 'Undangan', slug: 'undangan', icon: 'Mail', sort: 5, isActive: true },

  // anak: Iklan & Promosi
  { id: 'c-iklan-tiktok', parentId: 'c-iklan', level: 'anak', name: 'Iklan TikTok', slug: 'iklan-tiktok', icon: '', sort: 1, isActive: true },
  { id: 'c-iklan-produk', parentId: 'c-iklan', level: 'anak', name: 'Video Produk', slug: 'video-produk', icon: '', sort: 2, isActive: true },
  { id: 'c-iklan-testimoni', parentId: 'c-iklan', level: 'anak', name: 'Testimoni', slug: 'testimoni', icon: '', sort: 3, isActive: true },

  // anak: Animasi
  { id: 'c-animasi-logo', parentId: 'c-animasi', level: 'anak', name: 'Animasi Logo', slug: 'animasi-logo', icon: '', sort: 1, isActive: true },
  { id: 'c-animasi-2d', parentId: 'c-animasi', level: 'anak', name: 'Animasi 2D', slug: 'animasi-2d', icon: '', sort: 2, isActive: true },

  // anak: Konten Sosial
  { id: 'c-sosial-ugc', parentId: 'c-sosial', level: 'anak', name: 'UGC', slug: 'ugc', icon: '', sort: 1, isActive: true },
  { id: 'c-sosial-reels', parentId: 'c-sosial', level: 'anak', name: 'Reels & Shorts', slug: 'reels-shorts', icon: '', sort: 2, isActive: true },

  // anak: Editing
  { id: 'c-editing-podcast', parentId: 'c-editing', level: 'anak', name: 'Potong Podcast', slug: 'potong-podcast', icon: '', sort: 1, isActive: true },
  { id: 'c-editing-subtitle', parentId: 'c-editing', level: 'anak', name: 'Subtitle & Caption', slug: 'subtitle-caption', icon: '', sort: 2, isActive: true },

  // anak: Undangan
  { id: 'c-undangan-pernikahan', parentId: 'c-undangan', level: 'anak', name: 'Undangan Pernikahan', slug: 'undangan-pernikahan', icon: '', sort: 1, isActive: true },
]

export const kategoriInduk = mockCategories.filter((c) => c.level === 'induk')
