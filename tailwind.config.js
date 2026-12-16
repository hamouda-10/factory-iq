/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        bg2: 'var(--bg2)',
        panel: 'var(--panel)',
        panel2: 'var(--panel2)',
        line: 'var(--line)',
        ink: 'var(--ink)',
        muted: 'var(--ink2)',
        faint: 'var(--ink3)',
        brand: 'var(--brand)',
        brand2: 'var(--brand2)',
        cyan: 'var(--cyan)',
        ok: 'var(--ok)',
        warn: 'var(--warn)',
        bad: 'var(--bad)'
      },
      fontFamily: {
        sans: ['IBM Plex Sans Arabic', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Aref Ruqaa', 'Amiri', 'serif'],
        num: ['Inter', 'system-ui', 'sans-serif']
      },
      borderRadius: { xl2: '18px' },
      boxShadow: {
        panel: '0 24px 60px -30px rgba(0,0,0,.55)',
        lift: '0 18px 40px -18px rgba(0,0,0,.5)'
      }
    }
  },
  plugins: []
}
