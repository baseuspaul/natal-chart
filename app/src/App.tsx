import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import { GUIDE_PATH } from './lib/seo'

const GuidePage = lazy(() => import('./pages/GuidePage'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path={GUIDE_PATH}
        element={
          <Suspense fallback={<main className="mx-auto min-h-dvh max-w-3xl px-4 py-16 text-muted-foreground">Загружаем руководство…</main>}>
            <GuidePage />
          </Suspense>
        }
      />
    </Routes>
  )
}
