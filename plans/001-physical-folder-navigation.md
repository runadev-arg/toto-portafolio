# 001 — Convert the project list into a physical folder navigation

- **Status**: DONE
- **Commit**: unversioned
- **Severity**: HIGH
- **Category**: Physicality, easing, navigation
- **Estimated scope**: 2 files, medium rewrite

## Problem

The current home renders one folder expanded inline and gives every closed folder its
own 91 px box. Even with a negative margin, that reads as an accordion/card list rather
than a continuous office-file stack:

```tsx
// src/App.tsx:107, 173-198 — current
const [activeProject, setActiveProject] = useState(projects[0].id)

<article className="folder-case" data-active={isActive}>
  <button className="folder-trigger" onClick={() => openProject(project.id)}>
```

```css
/* src/styles.css:184-214 — current */
.folder-case { height: 91px; overflow: clip; }
.folder-case + .folder-case { margin-top: -24px; }
.folder-case[data-active='true'] { height: auto; min-height: 480px; }
```

The user wants the reference mechanic: all folders closed initially, no dark gutter
between them, a bottom-edge hinge on hover, and real navigation to a case page after a
deliberate folder-exit sequence.

## Target

Home stack geometry at desktop:

```css
:root {
  --folder-offset: 60px;
  --folder-perspective: 3000px;
  --folder-angle: 3deg;
  --folder-lift: 16px;
  --folder-duration: 650ms;
  --folder-ease: cubic-bezier(.33, 1, .68, 1);
}

.folder-stack {
  position: relative;
  min-height: calc(100svh + (var(--folder-count) - 1) * var(--folder-offset));
  perspective: var(--folder-perspective);
  transform-style: preserve-3d;
}

.folder-group {
  position: absolute;
  inset-inline: 0;
  top: calc(var(--folder-index) * var(--folder-offset));
  height: calc(100svh - var(--folder-index) * var(--folder-offset));
  margin-top: -4px;
  transform-origin: center bottom;
  transform-style: preserve-3d;
  transition:
    transform var(--folder-duration) var(--folder-ease),
    height var(--folder-duration) var(--folder-ease);
}
```

- Each group is a full-height folder body; the next group covers it after 60 px.
- No `gap`, border spacing, or visible dark strip between adjacent folder bodies.
- The body has `border-radius: 4px 4px 0 0` and `box-shadow: 0 -1px 8px rgb(0 0 0 / 15%)`.
- The tab rises 44 px above the body. Shape it as a physical folder tab using an SVG
  silhouette or a CSS pseudo-element/clip-path with curved shoulders; it must not read
  as a pill floating inside a rectangle.
- Initial state has no active/expanded project.

Hover/focus on fine pointers only:

```css
@media (hover: hover) and (pointer: fine) {
  .folder-group:hover,
  .folder-group:has(.folder-link:focus-visible) {
    transform: rotateX(3deg) translateZ(16px);
  }

  .folder-group:hover ~ .folder-group,
  .folder-group:has(.folder-link:focus-visible) ~ .folder-group {
    transform: rotateX(3deg) translateZ(calc((var(--folder-index) + 1) * 2px));
  }
}
```

Use `transform-origin: center bottom`. Do not lift the card with `translateY(-Npx)`;
the physical metaphor is a front cover opening on its lower hinge.

Click/navigation sequence:

1. Every folder is a real link whose target is `/projects/:slug` and remains usable
   with keyboard/modifier click.
2. For a normal primary click, immediately call `history.pushState` with the target URL,
   set `phase = 'exiting'`, and preserve the home DOM until the exit finishes.
3. The selected folder remains completely still.
4. Every non-selected folder transitions to `transform: translateY(120%)`.
5. Use an intent hold of 320 ms, then 110 ms stagger between the non-selected folders,
   each with `650ms cubic-bezier(.33,1,.68,1)`. With four folders, route content mounts
   after the final transform completes (approximately 1.19 s).
6. Then render the project route in a `case-entering` phase. Its entire viewport starts
   as the same folder color, so the remaining selected sheet becomes the new page without
   a dark flash or crossfade.
7. On the new route, run a second, visibly separate opening phase: keep a solid
   `.case-cover` in the selected folder color over the dossier, anchored at `center bottom`.
   After two animation frames, transition that cover with
   `transform: perspective(3000px) rotateX(-88deg)` and `opacity: 0` over
   `850ms cubic-bezier(.33,1,.68,1)`. Reveal the warm-paper dossier beneath with
   `opacity 320ms ease-out 180ms` and `translateY(12px) -> translateY(0)` using the same
   850 ms curve. This is the literal folder-opening moment after route navigation.
8. Keep the case page background set to the selected folder color through the whole
   opening sequence; only the inner paper is warm white.
9. `popstate` must cancel pending timers and synchronously render the URL's home/case state.

Use CSS transitions, not keyframes, for the reversible folder transforms. The current
`document.startViewTransition` active-folder swap may be removed; it does not reproduce
the reference exit choreography.

## Repo conventions to follow

- Project data and all React markup live in `src/App.tsx`.
- Motion tokens live in `:root` in `src/styles.css`.
- Existing press feedback is subtle (`scale(.985)`) and hover transforms are already
  gated by `(hover: hover) and (pointer: fine)`.
- Preserve the monochrome folder colors in the `projects` data.

## Steps

1. In `src/App.tsx`, replace `activeProject` with a URL-aware route state and an exit
   state containing the selected slug and phase.
2. Add `popstate` synchronization and cleanup for the navigation timers.
3. Replace the inline-expanded article/button markup with a `footer`-level physical
   stack of real project links. Set `--folder-index`, `--folder-count`, `--folder`, and
   `--exit-delay` inline per folder.
4. Remove all inline `folder-content` rendering on the home route.
5. In `src/styles.css`, replace the current 91 px accordion model with absolute folder
   groups offset by 60 px and the exact perspective/hinge tokens above.
6. Add `data-phase='exiting'` and `data-selected` selectors: selected stays still; all
   others move to `translateY(120%)` using their stagger delay.
7. Add the route-entry state and the full-viewport `.case-cover` described above. The
   opening must begin only after the project route has mounted, not concurrently with
   the home-folder exit.
8. For mobile, use `--folder-offset: 52px`, keep zero gaps, turn off hover-only hinge,
   and retain direct-tap navigation.
9. Under `prefers-reduced-motion: reduce`, skip positional motion and mount the route
   after a 120–180 ms opacity response; do not wait 1.19 s.

## Boundaries

- Do not change the intro copy or the project titles.
- Do not add an animation library.
- Do not animate layout properties during the click; only `transform` and `opacity`.
- Do not reproduce Mosby Files' colors, names, copy, images, or branding.
- If the current source differs materially from the excerpts above, stop and report drift.

## Verification

- **Mechanical**: run `npm run typecheck` and `npm run build`; both exit 0.
- **Feel check**:
  - At rest, every adjacent folder body touches the next with no dark line/gutter.
  - Hover a middle folder at desktop: it opens from the bottom edge and lower folders
    gain depth; the surface does not behave like a floating card.
  - Click a middle folder: its geometry remains fixed while all other folders exit down,
    staggered, and `/projects/:slug` appears only after the final exit. On that route,
    the same-color cover then opens on its bottom hinge and reveals the dossier; verify
    at 10% playback speed that these are two consecutive phases, not one crossfade.
  - Press Back: home returns with all folders closed and no stale exit state.
  - At 390 px width, tabs remain legible, folders still touch, and no horizontal scroll appears.
  - With reduced motion, there is no large translate or rotate.
- **Done when**: the initial home looks like one continuous physical file stack, and
  every project opens at its own URL through the selected-folder exit choreography.
