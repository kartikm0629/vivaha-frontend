import type { Metadata } from 'next'
import { Cormorant_Garamond, Jost } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import '@/styles/globals.css'
import { MandalaBackground } from '@/components/ui/mandala-background'
import { DemoBanner } from '@/components/ui/demo-banner'

// Skill: distinctive display font — editorial, luxury, culturally resonant
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

// Skill: refined body font — geometric warmth, not a SaaS/tech font
const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Vivaha — Wedding Planning',
  description: 'Premium wedding planning workspace for Indian couples and planners',
}

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('vivaha-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = stored ? stored === 'dark' : prefersDark;
    if (isDark) document.documentElement.classList.add('dark');
  } catch(e) {}
})();
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${cormorant.variable} ${jost.variable}`}>
        <a href="#root-content" className="skip-link">Skip to content</a>
        <DemoBanner />
        <MandalaBackground />
        <div aria-live="polite" aria-atomic="true" className="sr-only" id="toast-announcer" />
        <ThemeProvider>
          <AuthProvider>
            <div id="root-content" tabIndex={-1} className="focus:outline-none">
              {children}
            </div>
            <Toaster
              position="bottom-center"
              toastOptions={{
                duration: 3000,
                style: {
                  background: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontFamily: 'var(--font-body)',
                  padding: '12px 16px',
                  boxShadow: 'var(--shadow-lg)',
                },
                success: { iconTheme: { primary: '#2d7a4f', secondary: '#fff' } },
                error: { iconTheme: { primary: '#c0392b', secondary: '#fff' } },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
