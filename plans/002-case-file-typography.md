# 002 — Build the case-file page and replace the metadata typography

- **Status**: DONE
- **Commit**: unversioned
- **Severity**: MEDIUM
- **Category**: Typography, information architecture, cohesion
- **Estimated scope**: 4 files, medium rewrite

## Problem

The current project content is a short inline panel. It lacks a distinct project URL,
the physical dossier interior from the reference, and enough hierarchy to work as a
portfolio case study. The body falls back from Inter and the metadata is rendered as a
tiny generic system monospace:

```css
/* src/styles.css:4, 272-279, 331-351 — current */
font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
.folder-index { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
dl div { font-size: 11px; }
```

The user likes the serif folder/project titles, so those must remain visually unchanged.

## Target

Typography:

- Add `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`.
- Import IBM Plex Sans 400/500 and IBM Plex Mono 400/500 from `src/main.tsx`.
- Use IBM Plex Sans for intro, body copy, links, and metadata values.
- Use IBM Plex Mono only for indices and technical labels at 11–12 px, line-height 1.4,
  letter-spacing `.06em`; labels may be uppercase.
- Metadata values use IBM Plex Sans at 13–14 px and line-height 1.45.
- Keep the existing `Newsreader, Iowan Old Style, Baskerville, "Times New Roman", serif`
  family and weights for project/folder titles.

Each `/projects/:slug` renders a real dossier page:

1. Minimal sticky subheader: `← Índice` and `Proyecto NN / 04`.
2. Large case title and one-sentence summary on the dark background.
3. A project-colored folder body containing an inset warm-paper sheet (`#fffcf9`).
   Before the sheet is visible, the route-entry cover from plan 001 opens using the
   selected project's exact color; do not reveal a neutral background between states.
4. The sheet starts with a two-column overview: lead and narrative on the wider side;
   `Año`, `Estado`, `Rol`, `Hecho con` on the other, with a 90 px label column desktop.
5. Three compact narrative blocks: `Contexto`, `Problema`, `Respuesta`.
6. Two or three original abstract artifacts made with HTML/CSS: framed system diagram,
   stamped note, and a process strip. Slight rotations are allowed; no external imagery
   or copied reference assets.
7. A short `Qué hice` / `Resultado` close.
8. The final element is a full-width folder link for the next project. It is the page's
   footer and navigation; no conventional footer follows it.

Home structure:

- Remove `Ahora`, `Conectar`, and the existing conventional `<footer>`.
- Place the physical folder stack in a semantic `<footer id="projects">` immediately
  after the intro/main content.
- Nothing follows that stack in the document. The folders themselves are the footer.

## Repo conventions to follow

- Keep all case data in the existing `projects` array in `src/App.tsx`; extend each item
  with structured fields instead of duplicating per-route components.
- Keep the established monochrome palette and folder color CSS variable.
- Use existing `--ease-out` for small content reveals and the exact folder motion tokens
  from plan 001 for folder navigation.

## Steps

1. Install the two Fontsource packages and import the specified 400/500 weights in
   `src/main.tsx`.
2. Extend `Project` and every project item with `context`, `problem`, `response`,
   `contribution`, `outcome`, and three short artifact labels/steps.
3. Add `ProjectCase` in `src/App.tsx` with semantic header, main dossier, definition
   list, narrative sections, CSS artifacts, and a next-project folder link.
4. Wire `ProjectCase` to the URL route state created by plan 001.
5. Remove the `prose-section`, `connect-section`, and old footer from the home render.
6. Replace the root/body/metadata typography rules in `src/styles.css`; preserve title
   serif rules.
7. Add responsive dossier styles: one column below 760 px, 24 px paper padding, metadata
   below narrative, artifacts contained within width, and no sideways overflow.
8. Add focus-visible styles for index/next links and keep color contrast AA for text.
9. Update `README.md` to document `/projects/:slug`, where project content lives, and
   the two-font system.

## Boundaries

- Do not change the project names or the serif title treatment the user approved.
- Do not introduce stock photography or copy assets from Mosby Files.
- Do not add React Router; the four-route history layer is small enough to keep local.
- Do not restore a conventional footer below the folder stack or next-project folder.
- Do not add a UI component library.

## Verification

- **Mechanical**: `npm run typecheck` and `npm run build` exit 0; the production bundle
  includes the font files locally rather than depending on Google Fonts at runtime.
- **Feel check**:
  - `Año`, `Estado`, `Rol`, and `Hecho con` are clearly IBM Plex Mono labels, while their
    values are a larger IBM Plex Sans; they no longer resemble the prior tiny Consolas table.
  - Project titles retain the same serif character seen before the change.
  - Every project URL has an overview sheet, three narrative blocks, artifacts, and a
    next-project folder.
  - The home has no content below the folder stack; a case has no content below its next folder.
  - Keyboard focus is visible and Back/Forward preserve route content.
- **Done when**: all four case URLs read as monochrome physical dossiers and the folder
  stack, not a generic bar, is the footer everywhere.
