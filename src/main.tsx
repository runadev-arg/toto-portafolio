import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/*
 * Latin only, deliberately. Every non-ASCII character this site renders -- a e i
 * o u with acutes, u-diaeresis, n-tilde, the guillemets, the en and em dash --
 * sits inside U+0000-00FF or U+2000-206F, which is the latin subset. Nothing
 * reaches latin-ext, greek, cyrillic or vietnamese, so the full imports declared
 * forty extra faces that shipped on every build and were fetched on none of
 * them: 434 of the 510 KB of font files in dist were dead weight.
 *
 * The arrows are in no IBM Plex subset either way -- latin carries U+2191 and
 * U+2193 but not the ones used here -- so they render from the fallback stack
 * today and will tomorrow. Font matching is per glyph: a face without the glyph
 * hands it to the next family whether or not a unicode-range excluded it first,
 * and these point at the same woff2 files as before.
 *
 * If a word ever needs a latin-ext character, a Polish l-stroke or a Czech r,
 * it will silently come out in Arial. Add the latin-ext import back at that
 * point.
 */
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
