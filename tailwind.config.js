/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // ── Reference the CSS variables injected by next/font ──────────
        // next/font loads Cormorant Garamond as --font-display
        // next/font loads Jost             as --font-body
        // These vars are set on <body> via the layout className.
        // All font-display / font-heading / font-sans Tailwind utilities
        // now correctly resolve to the loaded fonts in both light & dark.
        display: ['var(--font-display)', 'Georgia', 'serif'],
        heading: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
        sans:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#fff5f0', 100: '#ffe8dc', 200: '#ffd0b8',
          300: '#ffb08a', 400: '#ff8a57', 500: '#f96a2c',
          600: '#e85520', 700: '#c43f14', 800: '#9c3314',
          900: '#7e2e14', 950: '#441407',
        },
        warm: {
          50: '#fdfaf7', 100: '#f8f1ea', 200: '#f0e2d3',
          300: '#e5cdb5', 400: '#d6b08f', 500: '#c79572',
          600: '#b67e5a', 700: '#986649', 800: '#7c543d',
          900: '#654535', 950: '#36231a',
        },
        cinnamon: {
          50: '#fdf6ef', 100: '#faebd7', 200: '#f4d4ae',
          300: '#ecb67a', 400: '#e39144', 500: '#dc741f',
          600: '#cd5a15', 700: '#aa4314', 800: '#883619',
          900: '#6e2e18', 950: '#3b150a',
        },
        surface: {
          900: '#1c1009', 800: '#2a1a0e', 700: '#3a2416',
          600: '#4d3220', 500: '#62412c',
        },
      },
      borderRadius: {
        xl: '0.75rem', '2xl': '1rem', '3xl': '1.5rem',
      },
      boxShadow: {
        'warm-sm': '0 1px 3px rgba(200,120,60,0.12)',
        'warm-md': '0 4px 12px rgba(200,120,60,0.16)',
        'warm-lg': '0 8px 32px rgba(200,120,60,0.2)',
        'warm-xl': '0 20px 60px rgba(200,120,60,0.25)',
      },
      animation: {
        'fade-in':    'fadeIn 0.25s ease-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'slide-left': 'slideInLeft 0.3s ease-out',
        'scale-in':   'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn:      { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:     { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideInLeft: { '0%': { opacity: '0', transform: 'translateX(-20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        scaleIn:     { '0%': { opacity: '0', transform: 'scale(0.96)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
