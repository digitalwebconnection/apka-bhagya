import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import Loader from './components/common/Loader'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import SmoothScroll from './components/layout/SmoothScroll'
import { ThemeProvider } from './components/layout/ThemeProvider'
import ScrollToTop from './components/ScrollToTop'
import AppRoutes from './routes'
import FinalCTA from './pages/Home/sections/final-cta/FinalCTA'

const isProtectedMedia = (target: EventTarget | null): boolean =>
  target instanceof Element && Boolean(target.closest('img, picture, canvas'))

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
            <div className="flex min-h-screen flex-col bg-(--tone-bg) text-(--tone-body) transition-colors duration-200">
              <Navbar />
              <main className="flex-1 pb-24 md:pb-0">
                <AppRoutes />
              </main>
              <FinalCTA />
              <Footer />
            </div>
          )}
        </BrowserRouter>
      </SmoothScroll>
    </ThemeProvider>
  )
}
