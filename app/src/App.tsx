import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import { ABOUT_PATH, ASPECTS_GUIDE_PATH, GUIDE_PATH, HOUSES_GUIDE_PATH, SYNASTRY_GUIDE_PATH } from './lib/seo'
import { PLANET_SIGN_PAGES } from './lib/planetSignPages'

const GuidePage = lazy(() => import('./pages/GuidePage'))
const HousesGuidePage = lazy(() => import('./pages/HousesGuidePage'))
const AspectsGuidePage = lazy(() => import('./pages/AspectsGuidePage'))
const SynastryGuidePage = lazy(() => import('./pages/SynastryGuidePage'))
const PlanetSignPage = lazy(() => import('./pages/PlanetSignPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const loading = <main className="mx-auto min-h-dvh max-w-3xl px-4 py-16 text-muted-foreground">Загружаем руководство…</main>

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path={ABOUT_PATH} element={<Suspense fallback={loading}><AboutPage /></Suspense>} />
      <Route path={GUIDE_PATH} element={<Suspense fallback={loading}><GuidePage /></Suspense>} />
      <Route path={HOUSES_GUIDE_PATH} element={<Suspense fallback={loading}><HousesGuidePage /></Suspense>} />
      <Route path={ASPECTS_GUIDE_PATH} element={<Suspense fallback={loading}><AspectsGuidePage /></Suspense>} />
      <Route path={SYNASTRY_GUIDE_PATH} element={<Suspense fallback={loading}><SynastryGuidePage /></Suspense>} />
      {PLANET_SIGN_PAGES.map((page) => (
        <Route
          key={page.path}
          path={page.path}
          element={<Suspense fallback={loading}><PlanetSignPage page={page} /></Suspense>}
        />
      ))}
    </Routes>
  )
}
