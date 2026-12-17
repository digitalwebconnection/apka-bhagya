import { createContext } from 'react'

export type ThemePreference = 'auto' | 'day' | 'night'
export type ResolvedThemeMode = 'day' | 'night'

export const theme = {
  defaultPreference: 'auto' as ThemePreference,
  storageKey: 'astro-theme-mode',
}

export interface ThemeContextValue {
  preference: ThemePreference
  mode: ResolvedThemeMode
  isNight: boolean
  setPreference: (pref: ThemePreference) => void
  toggleMode: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function applyThemeToDocument(
  mode: ResolvedThemeMode,
  preference?: ThemePreference,
): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const isDark = mode === 'night'
  root.dataset.mode = mode
  root.classList.toggle('dark', isDark)
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta) {
    meta.content =
      preference === 'auto' ? 'dark light' : isDark ? 'dark' : 'light'
  }
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeMeta) {
    themeMeta.content = isDark ? '#0B0907' : '#FFFFFF'
  }
}
