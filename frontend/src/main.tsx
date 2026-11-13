import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import './styles/global.css'
import { router } from './router'
import { PenyediaSesi } from './lib/sesi'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PenyediaSesi>
        <RouterProvider router={router} />
      </PenyediaSesi>
    </QueryClientProvider>
  </StrictMode>,
)
