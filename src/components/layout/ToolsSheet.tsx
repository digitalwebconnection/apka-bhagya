import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { ASTROLOGY_SERVICES } from '../../data/services'
import { useLenisLock } from '../../lib/lenisRegistry'

interface ToolsSheetProps {
  isOpen: boolean
  onClose: () => void
}

export default function ToolsSheet({ isOpen, onClose }: ToolsSheetProps) {
  const prefersReducedMotion = useReducedMotion()
  useLenisLock(isOpen)

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            id="mobile-tools-sheet"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Astrology Tools"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-3xl border-t border-(--tone-border) bg-(--tone-card) p-5 pb-8 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold text-(--tone-text)">
                  Astrology Tools
                </h2>
                <p className="text-xs text-(--tone-body)">
                  Choose a reading or calculator
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close tools menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-(--tone-border) bg-(--tone-bg) text-(--tone-text) transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ASTROLOGY_SERVICES.map(({ slug, path, name, description, icon: Icon }) => (
                <Link
                  key={slug}
                  to={path}
                  onClick={onClose}
                  className="flex flex-col rounded-2xl border border-(--tone-border) bg-(--tone-bg) p-3.5 transition-colors hover:border-gold/60"
                >
                  <span className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-gold">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-(--tone-text)">
                    {name}
                  </span>
                  <span className="mt-1 line-clamp-2 text-xs text-(--tone-body)">
                    {description}
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
