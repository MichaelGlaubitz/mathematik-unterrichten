/** @type {import('tailwindcss').Config} */
const TERRAKOTTA = {
  50: '#fbf3ee', 100: '#f5e1d4', 200: '#ebc0a6', 300: '#de9a74', 400: '#cf7647',
  500: '#c05a2c', 600: '#a54a22', 700: '#873c1d', 800: '#6c321c', 900: '#582a19', 950: '#2e150c',
};
const GRAPHIT = {
  50: '#f1f0ec', 100: '#e2e0d9', 200: '#c8c5bb', 300: '#a6a296', 400: '#847f72',
  500: '#5f5b51', 600: '#4a463e', 700: '#38352f', 800: '#282622', 900: '#1a1917', 950: '#111010',
};
const OCKER = {
  50: '#faf4e6', 100: '#f3e6c6', 200: '#e6cf98', 300: '#d6b36a', 400: '#c49a45',
  500: '#a9802c', 600: '#8b6720', 700: '#6d511b', 800: '#533e18', 900: '#3d2e14', 950: '#21180a',
};
const TINTE = {
  50: '#f8f5ee', 100: '#ebe5d6', 200: '#dcd5c5', 300: '#bfb39c', 400: '#a08f72',
  500: '#857355', 600: '#6c5c43', 700: '#564938', 800: '#3f352a', 900: '#2a241d', 950: '#17130f',
};

export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Hellmodus: erhöhte Flächen (Karten, Header) — cremiges „Papier“, kein reines Weiß
        surface: '#fdfbf6',
        // Warmes, akademisches Farbschema
        ink: {
          // 50 = Seitengrund „Creme“ (wie in der Magazin-Reportage)
          50: '#f8f5ee',
          100: '#ebe5d6',
          200: '#dcd5c5',
          300: '#bfb39c',
          400: '#a08f72',
          500: '#857355',
          600: '#6c5c43',
          700: '#564938',
          800: '#3f352a',
          900: '#2a241d',
        },
        // Einzige Akzentfarbe: Terrakotta – sparsam (Links, Anfangsbuchstaben, Kennzahlen)
        accent: {
          50: '#fbf3ee',
          100: '#f5e1d4',
          200: '#ebc0a6',
          300: '#de9a74',
          400: '#cf7647',
          500: '#c05a2c',
          600: '#a54a22',
          700: '#873c1d',
          800: '#6c321c',
          900: '#582a19',
        },
        // Nacht: Grund der Bildstrecken
        nacht: '#0b0b0c',
        // Zusätzliche Lebendigkeit (sparsam einsetzen: Akzente, Verläufe)
        // ── Magazin-Palette: Fremdfarben umgelenkt ─────────────────────────────
        // Ältere Seiten nutzen noch Tailwinds rose/emerald/teal/violet … Statt
        // hunderte Klassen umzuschreiben, zeigen diese Namen hier auf die drei
        // Hausfarben. Neue Klassen bitte gleich mit accent / graphit / ink schreiben.
        //   rose, red, pink, fuchsia        → Terrakotta (falsch, Warnung)
        //   emerald, green, teal, lime,
        //   cyan, sky                       → Graphit, das Grau der Schiefertafel (richtig)
        //   violet, purple, indigo          → warmes Grau (ink)
        graphit: GRAPHIT,
        tinte: TINTE,
        rose: TERRAKOTTA, red: TERRAKOTTA, pink: TERRAKOTTA, fuchsia: TERRAKOTTA,
        emerald: GRAPHIT, green: GRAPHIT, teal: GRAPHIT, lime: GRAPHIT, cyan: GRAPHIT, sky: GRAPHIT,
        violet: TINTE, purple: TINTE, indigo: TINTE,
        // Seit 12/2026 auch die kühlen Grautöne und die Gelb-Orange-Reihe: Im
        // Dunkelmodus gaben slate-Flächen den Seiten einen bläulichen Ton,
        // der nicht zur Nacht des Papier-Schemas passt.
        //   slate, neutral                  → Graphit
        //   amber, yellow                   → Ocker (Hinweis, „Kurz gesagt“)
        //   orange                          → Terrakotta
        slate: GRAPHIT, neutral: GRAPHIT,
        amber: OCKER, yellow: OCKER,
        orange: TERRAKOTTA, coral: TERRAKOTTA,
      },
      fontFamily: {
        // Hausschriften (Neugestaltung 12/2026): Überschriften in Cormorant Garamond,
        // Bedienung und Kleintext in Source Sans 3, langer Lesetext in Libre Baskerville.
        display: ['"Cormorant Garamond"', '"Libre Baskerville"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        serif: ['"Libre Baskerville"', 'Baskerville', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.ink.800'),
            '--tw-prose-headings': theme('colors.ink.900'),
            '--tw-prose-links': theme('colors.accent.600'),
            '--tw-prose-bold': theme('colors.ink.900'),
            '--tw-prose-quotes': theme('colors.ink.700'),
            '--tw-prose-quote-borders': theme('colors.accent.500'),
            maxWidth: '70ch',
            fontFamily: theme('fontFamily.serif').join(', '),
          },
        },
        invert: {
          css: {
            '--tw-prose-body': theme('colors.ink.200'),
            '--tw-prose-headings': theme('colors.ink.50'),
            '--tw-prose-lead': theme('colors.ink.300'),
            '--tw-prose-links': theme('colors.accent.100'),
            '--tw-prose-bold': theme('colors.ink.50'),
            '--tw-prose-counters': theme('colors.ink.300'),
            '--tw-prose-bullets': theme('colors.ink.500'),
            '--tw-prose-hr': theme('colors.ink.700'),
            '--tw-prose-quotes': theme('colors.ink.200'),
            '--tw-prose-quote-borders': theme('colors.accent.500'),
            '--tw-prose-captions': theme('colors.ink.300'),
            '--tw-prose-code': theme('colors.ink.50'),
            '--tw-prose-pre-code': theme('colors.ink.100'),
            '--tw-prose-pre-bg': theme('colors.ink.800'),
            '--tw-prose-th-borders': theme('colors.ink.600'),
            '--tw-prose-td-borders': theme('colors.ink.700'),
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
