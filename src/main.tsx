import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Website from './Website'
import { LoadingScreen } from './components/LoadingIndicator'

const PosApp = lazy(() => import('./App.tsx'))
const isHomePath = window.location.pathname === '/' || window.location.pathname === '/index.html'
const openPos = import.meta.env.MODE === 'native' ||
  (isHomePath && new URLSearchParams(window.location.search).get('app') === '1')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {openPos
      ? <Suspense fallback={<LoadingScreen label="Loading Smart POS…" />}><PosApp /></Suspense>
      : <Website />}
  </StrictMode>,
)
