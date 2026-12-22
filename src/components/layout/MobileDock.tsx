import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BookOpen, Grid2X2, Home, Info } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import ToolsSheet from './ToolsSheet'

export default function MobileDock() {
  const [toolsOpen, setToolsOpen] = useState(false)
  const { pathname, search, hash } = useLocation()
  const routeKey = `${pathname}${search}${hash}`
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey)
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey)
    if (toolsOpen) {
      setToolsOpen(false)
    }
  }

  const isToolsActive = toolsOpen || pathname.startsWith('/services')

  const linkClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-medium transition-colors ${
      isActive
        ? 'bg-gold text-black font-semibold'
        : 'text-[var(--tone-body)] hover:bg-[var(--tone-brown-soft)]/50 hover:text-[var(--tone-text)]'
    }`

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-4 bottom-4 z-40 rounded-2xl border border-(--tone-border) bg-(--tone-card)/95 p-1.5 shadow-xl backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-4 gap-1">
          <li>
            <NavLink to="/" end className={({ isActive }) => linkClass(isActive)}>
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Home</span>
            </NavLink>
          </li>

          <li>
            <NavLink to={PATHS.about} className={({ isActive }) => linkClass(isActive)}>
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>About</span>
            </NavLink>
          </li>

          <li>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              aria-controls="mobile-tools-sheet"
              className={`w-full ${linkClass(isToolsActive)}`}
            >
              <Grid2X2 className="h-4 w-4" aria-hidden="true" />
              <span>Tools</span>
            </button>
          </li>

          <li>
            <NavLink to={PATHS.services.learn} className={({ isActive }) => linkClass(isActive)}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Learn</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <ToolsSheet isOpen={toolsOpen} onClose={() => setToolsOpen(false)} />
    </>
  )
}
