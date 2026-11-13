import { Outlet } from 'react-router'
import { PublicHeader } from './PublicHeader'
import { PublicFooter } from './PublicFooter'

export function PublicLayout() {
  return (
    <div className="kisi-latar flex min-h-dvh flex-col">
      <PublicHeader />
      {/* 96px: ruang agar kapsul navigasi tidak menutupi isi */}
      <main className="flex-1 pt-20 sm:pt-24">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
