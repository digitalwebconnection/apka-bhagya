import { useEffect, useState } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import Loader from './components/common/Loader'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import SmoothScroll from './components/layout/SmoothScroll'
import { ThemeProvider } from './components/layout/ThemeProvider'
import ScrollToTop from './components/ScrollToTop'
import AppRoutes from './routes'
import { PATHS } from './routes/paths'
import FinalCTA from './pages/Home/sections/final-cta/FinalCTA'

const isProtectedMedia = (target: EventTarget | null): boolean =>
  target instanceof Element && Boolean(target.closest('img, picture, canvas'))

const HIDE_GLOBAL_CTA_PATHS = new Set<string>([
  PATHS.about,
  PATHS.contact,
  PATHS.privacyPolicy,
  PATHS.terms,
  PATHS.disclaimer,
])

function shouldShowGlobalFinalCta(pathname: string): boolean {
  if (HIDE_GLOBAL_CTA_PATHS.has(pathname)) return false
  if (pathname === PATHS.home) return true
  if (
    pathname === PATHS.services.root ||
    pathname.startsWith(`${PATHS.services.root}/`)
  ) {
    return true
  }
  // Hide on 404 catch-all routes
  return false
}

function AppShell() {
  const { pathname } = useLocation()
  const showGlobalCta = shouldShowGlobalFinalCta(pathname)

  return (
    <div className="flex min-h-screen flex-col bg-(--tone-bg) text-(--tone-body) transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 pb-24 outline-none md:pb-0">
        <AppRoutes />
      </main>
      {showGlobalCta && <FinalCTA />}
      <Footer />
    </div>
  )
}

export default function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsInitialLoading(false)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const preventMediaAction = (event: Event) => {
      if (isProtectedMedia(event.target)) {
        event.preventDefault()
      }
    }

    const listenerOptions: AddEventListenerOptions = { capture: true }
    const protectedEvents = ['contextmenu', 'dragstart', 'selectstart', 'copy'] as const

    for (const eventName of protectedEvents) {
      document.addEventListener(eventName, preventMediaAction, listenerOptions)
    }

    return () => {
      for (const eventName of protectedEvents) {
        document.removeEventListener(eventName, preventMediaAction, listenerOptions)
      }
    }
  }, [])

  return (
    <ThemeProvider>
      <SmoothScroll>
        <BrowserRouter>
          <ScrollToTop />
          {isInitialLoading ? (
            <Loader variant="page" className="min-h-screen" />
          ) : (
            <AppShell />
          )}
        </BrowserRouter>
      </SmoothScroll>
    </ThemeProvider>
  )
}
