/** @type {import('tailwindcss').Config} */

// Every colour is a CSS variable holding RGB channels, defined twice in
// src/styles/index.css: once for the light theme (:root) and once for the
// dark theme (.dark). Components use these names only, so one set of classes
// serves both themes. No hex values outside index.css (index.html's
// theme-color is the one exception).
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  // The theme is a class on <html>, set before first paint by index.html and
  // kept in step by src/utils/theme.js (system, light or dark).
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '375px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        ground: token('ground'),       // page
        surface: token('surface'),     // cards, header, inputs
        ink: token('ink'),             // text
        'ink-2': token('ink-2'),       // secondary text
        'ink-3': token('ink-3'),       // captions, meta
        line: token('line'),           // card and divider borders
        'line-2': token('line-2'),     // input and chip borders
        sand: token('sand'),           // muted fills: skeletons, hovers, notes
        accent: token('accent'),       // primary buttons and selected state
        'on-accent': token('on-accent'), // text on accent
        brand: token('brand'),         // logo mark and icons; decoration, never body text
        tag: token('tag'),             // fact tags
        'tag-ink': token('tag-ink'),   // text on tag
        // Older names still used by pages restyled in phase 2. Both themes
        // define them so those pages stay readable in dark mode meanwhile.
        gold: token('gold'),
        'gold-ink': token('gold-ink'),
        leaf: token('leaf'),
        laterite: token('laterite'),
        warn: token('warn'),
        'warn-accent': token('warn-accent'),
        'warn-ink': token('warn-ink'),
      },
      boxShadow: {
        card: 'var(--shadow-card)',     // cards: soft in light, none in dark (border instead)
        lift: 'var(--shadow-card)',     // older name for the same shadow
        float: 'var(--shadow-float)',   // bottom bar, menus
      },
      borderRadius: {
        card: '20px',
      },
      backgroundImage: {
        // The top of every page: coral to ground in light, forest to ground in dark.
        'page-top': 'linear-gradient(180deg, rgb(var(--top-from)) 0%, rgb(var(--ground)) 100%)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        ml: ['Manjari', 'sans-serif'],  // Malayalam only
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
        },
      },
    },
  },
  plugins: [],
}
