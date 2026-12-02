/**
 * Email design tokens. Mirrors the storefront palette in
 * src/app/(app)/globals.css so emails look like the website.
 * Email clients ignore CSS variables, so the values are repeated here.
 */
export const theme = {
  colors: {
    page: '#f3ecdf', // sand: area around the email
    ivory: '#fbf8f1', // site background
    card: '#fffdf8', // cards
    petal: '#ece3d0', // soft panels
    line: '#e6ddcc', // borders and rules
    cocoa: '#161a12', // headings, buttons, footer
    text: '#1c1f18', // body text
    taupe: '#6b675b', // secondary text
    gold: '#86662a', // eyebrows and links
    goldLight: '#e3c27a', // accents on dark
    goldMid: '#c49a45',
    leaf: '#3b6a38', // success
    leafSoft: '#d9e6d6',
    warningSoft: '#f3e2c2',
    warningText: '#5c4413',
    errorSoft: '#f0d0c9',
    errorText: '#7a2a22',
  },
  fonts: {
    // Instrument Serif and Manrope load in Apple Mail and iOS; the rest fall back.
    display: "'Instrument Serif', Georgia, 'Times New Roman', serif",
    sans: "'Manrope', 'Segoe UI', Helvetica, Arial, sans-serif",
  },
  radius: '8px',
  width: 600,
} as const
