'use client'
import { createContext, useContext, useState, useEffect } from 'react'

export type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggleTheme: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light')

  const applyTheme = (next: Theme) => {
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  useEffect(() => {
    const stored = localStorage.getItem('vivaha-theme') as Theme | null
    const mq = window.matchMedia('(prefers-color-scheme: dark)')

    // Apply initial theme (stored preference wins over OS)
    const initial: Theme = stored ?? (mq.matches ? 'dark' : 'light')
    applyTheme(initial)

    // Re-sync when OS changes — only if user has not manually overridden
    const handleChange = (e: MediaQueryListEvent) => {
      const hasManualOverride = !!localStorage.getItem('vivaha-theme')
      if (!hasManualOverride) applyTheme(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    applyTheme(next)
    localStorage.setItem('vivaha-theme', next)
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useThemeContext() {
  return useContext(ThemeContext)
}
