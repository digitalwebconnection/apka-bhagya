import { useEffect, useState, type ReactNode } from 'react'
import {
  ThemeContext,
  applyThemeToDocument,
  theme,
  type ResolvedThemeMode,
  type ThemePreference,
} from '../../lib/theme'

function getInitialPreference(): ThemePreference {
  if (typeof window === 'undefined') return theme.defaultPreference
  try {
    const saved = window.localStorage.getItem(theme.storageKey)
    if (saved === 'auto' || saved === 'day' || saved === 'night') return saved
  } catch {
    // Ignore storage access errors
  }
  return theme.defaultPreference
}

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(getInitialPreference)
  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }
    mq.addListener(onChange)
    return () => mq.removeListener(onChange)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const onStorage = (e: StorageEvent) => {
      if (e.key !== theme.storageKey) return
      if (e.newValue === 'auto' || e.newValue === 'day' || e.newValue === 'night') {
        setPreferenceState(e.newValue)
      } else if (e.newValue === null) {
        setPreferenceState(theme.defaultPreference)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const mode: ResolvedThemeMode =
    preference === 'auto' ? (systemDark ? 'night' : 'day') : preference

  useEffect(() => {
    applyThemeToDocument(mode, preference)
    try {
      window.localStorage.setItem(theme.storageKey, preference)
    } catch {
      // Ignore storage access errors
    }
  }, [mode, preference])

  const setPreference = (next: ThemePreference) => {
    setPreferenceState(next)
  }

  const toggleMode = () => {
    const nextMode: ResolvedThemeMode = mode === 'night' ? 'day' : 'night'
    applyThemeToDocument(nextMode, nextMode)
    setPreferenceState(nextMode)
  }

  return (
    <ThemeContext.Provider
      value={{
        preference,
        mode,
        isNight: mode === 'night',
        setPreference,
        toggleMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
