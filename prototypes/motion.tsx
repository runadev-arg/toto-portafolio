/*
 * Prototype harness — folder motion A/B.
 *
 * Two entries behind the picker: production as it stands today, and the same
 * scene with all six audit changes applied together. The motion engine below
 * is a port of the sequence logic in src/App.tsx; the CSS driving it is a
 * verbatim copy (base.css) plus a scoped overlay (variants.css).
 *
 * ISOLATED SURFACE. Nothing in src/ imports anything from this directory.
 * Reached at /prototypes/motion.html — its own Vite entry, so no production
 * route, router or config was touched to make it reachable.
 *
 * Deliberately NOT ported, because none of the six changes touch them and each
 * would add noise: Lenis smooth scroll, the DecryptedText hover churn, the
 * draggable desk artifacts, history/popstate routing, and the case page's
 * own arrow-key project stepping (the picker owns the arrow keys here).
 *
 * Every duration is read from CSS at the moment a sequence starts, so the JS
 * cannot drift from the active entry's tokens the way OPEN.travel can drift
 * from --travel in production.
 */

import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './base.css'
import './variants.css'
import { type Project, projects } from './data'

/* ---------------------------------------------------------------------------
   Entries
   ------------------------------------------------------------------------- */

type VariantId = 'baseline' | 'all'

/* Baseline reads first in the list, but the picker OPENS on "Todo" — see
   DEFAULT_VARIANT. Baseline is the thing you flip to in order to check what
   changed, not the thing you start from. */
const VARIANTS: { id: VariantId; name: string }[] = [
  { id: 'baseline', name: 'Base' },
  { id: 'all', name: 'Todo' },
]

const DEFAULT_VARIANT = 1

/* ---------------------------------------------------------------------------
   Types — ported from src/App.tsx
   ------------------------------------------------------------------------- */

type Route = { kind: 'home' } | { kind: 'case'; slug: string }
type OpenPhase = 'closed' | 'opening' | 'rising' | 'landed'
type Rect = { top: number; left: number; width: number; height: number }

type Opening = {
  project: Project
  source: Rect | null
  target: Rect | null
  phase: OpenPhase
}

type FolderStyle = CSSProperties & {
  '--folder': string
  '--folder-index': number
  '--folder-count': number
  '--exit-delay': string
}
type ColorStyle = CSSProperties & { '--folder': string; '--folder-count': number }
type StepStyle = CSSProperties & { '--i': number }
type OverlayStyle = CSSProperties & { '--folder': string; '--folder-count': number }

/* ---------------------------------------------------------------------------
   Timings, read from the live cascade.
   ------------------------------------------------------------------------- */

type Timings = {
  exitStagger: number
  windUp: number
  travel: number
  flipDelay: number
  flip: number
  reveal: number
  lineStagger: number
  rise: number
  shut: number
  shove: number
  beat: number
  arrive: number
  edgeOn: number
}

function toMs(raw: string): number {
  const value = raw.trim()
  if (value.endsWith('ms')) return parseFloat(value)
  if (value.endsWith('s')) return parseFloat(value) * 1000
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

function readTimings(stage: HTMLElement | null): Timings {
  const el = stage ?? document.documentElement
  const cs = getComputedStyle(el)
  const ms = (name: string) => toMs(cs.getPropertyValue(name))
  const edgeOn = parseFloat(cs.getPropertyValue('--flip-edge-on'))

  return {
    // JS-only in production (OPEN.exitStagger); no CSS token mirrors it.
    exitStagger: 20,
    windUp: ms('--wind-up'),
    travel: ms('--travel'),
    flipDelay: ms('--flip-delay'),
    flip: ms('--flip'),
    reveal: ms('--reveal'),
    lineStagger: ms('--line-stagger'),
    rise: ms('--rise'),
    shut: ms('--shut'),
    shove: ms('--shove'),
    beat: ms('--beat'),
    arrive: ms('--arrive'),
    edgeOn: Number.isFinite(edgeOn) ? edgeOn : 0.5,
  }
}

/* production OPEN.landed(): the headline does not wait for the cover to
   finish, it starts when the cover goes edge-on and staggers per line. */
function landedAfter(t: Timings): number {
  return t.flipDelay + t.flip * t.edgeOn + t.lineStagger + t.reveal
}

/* ---------------------------------------------------------------------------
   Scroll helpers. No Lenis here — see the header note.
   ------------------------------------------------------------------------- */

function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}

function scrollToPile() {
  window.scrollTo({ top: document.body.scrollHeight, left: 0, behavior: 'instant' })
}

function lockScroll() {
  document.documentElement.style.overflow = 'hidden'
}

function unlockScroll() {
  document.documentElement.style.overflow = ''
}

function rectData(rect: DOMRect): Rect {
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
}

function lane(project: Project) {
  return projects.findIndex((item) => item.id === project.id)
}

function isPlainPrimaryClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

/* ---------------------------------------------------------------------------
   Folder pieces — ported verbatim in structure from src/App.tsx so the CSS
   copied into base.css finds exactly the tree it expects.
   ------------------------------------------------------------------------- */

function FolderTab({ project }: { project: Project }) {
  const index = lane(project)
  const style = { '--tab-i': index, '--tab-slot': index % 3 } as CSSProperties
  return (
    <span className="folder-tab" style={style}>
      {project.title}
    </span>
  )
}

function FolderCoverBack({ project }: { project: Project }) {
  return (
    <div className="folder-cover-face folder-cover-back">
      <div className="folder-cover-note">
        <p className="technical-label">Expediente</p>
        <p className="folder-cover-number">{project.number}</p>
      </div>
    </div>
  )
}

function TravellingFolder({ opening }: { opening: Opening }) {
  const { project, source, target, phase } = opening
  if (!source || !target) return null

  const closed = phase === 'closed'
  const style: OverlayStyle = {
    '--folder': project.color,
    '--folder-count': projects.length,
    top: target.top,
    left: target.left,
    width: closed ? source.width : target.width,
    height: closed ? source.height : target.height,
    transform: closed
      ? `translate3d(${source.left - target.left}px, ${source.top - target.top}px, 0)`
      : 'translate3d(0, 0, 0)',
  }

  return (
    <div className="travelling-folder" data-phase={phase} style={style} aria-hidden="true">
      <FolderTab project={project} />
      <div className="folder-shell">
        <div className="folder-back" />
        <div className="folder-paper" />
        <div className="folder-cast" />
        <div className="folder-cover">
          <div className="folder-cover-face folder-cover-front">
            <span className="folder-index">
              Proyecto {project.number} <span>↗</span>
            </span>
          </div>
          <FolderCoverBack project={project} />
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   The case page
   ------------------------------------------------------------------------- */

type ProjectCaseProps = {
  project: Project
  folderRef?: RefObject<HTMLDivElement | null>
  openPhase: OpenPhase | null
  leaving: boolean
  swapping: boolean
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, project: Project) => void
  onIndex: (event: MouseEvent<HTMLAnchorElement>) => void
}

function ProjectCase({
  project,
  folderRef,
  openPhase,
  leaving,
  swapping,
  onNavigate,
  onIndex,
}: ProjectCaseProps) {
  const projectIndex = projects.findIndex((item) => item.id === project.id)
  const nextProject = projects[(projectIndex + 1) % projects.length]
  const style: ColorStyle = {
    '--folder': project.color,
    '--folder-count': projects.length,
  }

  return (
    <div
      className="case-page"
      style={style}
      data-open={openPhase ?? 'idle'}
      data-leaving={leaving}
      data-swap={swapping ? 'out' : 'idle'}
    >
      <div className="case-desk">
        <header className="case-subheader">
          <a href="/" onClick={onIndex}>
            <span aria-hidden="true">←</span> Índice
          </a>
          <p>
            Proyecto {project.number} / {String(projects.length).padStart(2, '0')}
          </p>
          <a
            className="case-next"
            href={`/projects/${nextProject.id}`}
            onClick={(event) => onNavigate(event, nextProject)}
          >
            Siguiente <span aria-hidden="true">→</span>
          </a>
        </header>

        <main>
          <section className="case-hero" aria-labelledby="case-title">
            <p className="technical-label case-line" style={{ '--i': 0 } as StepStyle}>
              Caso seleccionado
            </p>
            <h1 id="case-title" className="case-line" style={{ '--i': 1 } as StepStyle}>
              {project.title}
            </h1>
          </section>

          <div
            ref={folderRef}
            className="case-folder"
            aria-label={`Expediente ${project.title}`}
          >
            <FolderTab project={project} />
            <div className="folder-shell">
              <div className="folder-back" />
              <div className="folder-paper" />
              <div className="folder-cast" />
              <div className="folder-cover" data-open="true">
                <div className="folder-cover-face folder-cover-front" aria-hidden="true">
                  <span className="folder-index">
                    Proyecto {project.number} <span>↗</span>
                  </span>
                </div>
                <FolderCoverBack project={project} />
              </div>

              <article className="paper-sheet">
                <p className="case-sheet-lead">{project.summary}</p>

                <section className="case-overview" aria-labelledby="overview-title">
                  <div>
                    <p className="technical-label">Resumen</p>
                    <h2 id="overview-title">Una herramienta hecha para desaparecer.</h2>
                    <p className="case-lead">{project.description}</p>
                  </div>

                  <dl className="case-metadata">
                    <div>
                      <dt>Año</dt>
                      <dd>{project.year}</dd>
                    </div>
                    <div>
                      <dt>Estado</dt>
                      <dd>{project.status}</dd>
                    </div>
                    <div>
                      <dt>Rol</dt>
                      <dd>{project.role}</dd>
                    </div>
                    <div>
                      <dt>Hecho con</dt>
                      <dd>{project.stack}</dd>
                    </div>
                  </dl>
                </section>

                <div className="narrative-grid">
                  <section>
                    <p className="technical-label">01 / Contexto</p>
                    <h3>El punto de partida</h3>
                    <p>{project.context}</p>
                  </section>
                  <section>
                    <p className="technical-label">02 / Problema</p>
                    <h3>La fricción real</h3>
                    <p>{project.problem}</p>
                  </section>
                  <section>
                    <p className="technical-label">03 / Respuesta</p>
                    <h3>Una intervención mínima</h3>
                    <p>{project.response}</p>
                  </section>
                </div>

                <section className="artifact-grid" aria-label="Artefactos del proceso">
                  <div className="artifact artifact-system">
                    <p className="technical-label">Mapa de sistema</p>
                    <div className="system-map" aria-hidden="true">
                      <span>{project.artifacts[0]}</span>
                      <i />
                      <span>{project.artifacts[1]}</span>
                      <i />
                      <span>{project.artifacts[2]}</span>
                    </div>
                  </div>

                  <div className="artifact artifact-note">
                    <span className="stamp">NOTA TK–{project.number}</span>
                    <p>
                      Si el sistema necesita explicar cada movimiento, todavía no está
                      suficientemente claro.
                    </p>
                  </div>

                  <div className="artifact artifact-process">
                    <p className="technical-label">Proceso</p>
                    <ol>
                      {project.artifacts.map((artifact, index) => (
                        <li key={artifact}>
                          <span>0{index + 1}</span>
                          {artifact}
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>

                <section className="case-close">
                  <div>
                    <p className="technical-label">Qué hice</p>
                    <p>{project.contribution}</p>
                  </div>
                  <div>
                    <p className="technical-label">Resultado</p>
                    <p>{project.outcome}</p>
                  </div>
                </section>
              </article>
            </div>
          </div>
        </main>

        <footer
          className="next-project"
          style={
            { '--folder': nextProject.color, '--folder-count': projects.length } as ColorStyle
          }
        >
          <a
            href={`/projects/${nextProject.id}`}
            onClick={(event) => onNavigate(event, nextProject)}
            aria-label={`Siguiente proyecto: ${nextProject.title}`}
          >
            <span className="next-tab">Siguiente expediente</span>
            <span className="next-title">{nextProject.title}</span>
            <span className="next-index">{nextProject.number} ↗</span>
          </a>
        </footer>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   The index
   ------------------------------------------------------------------------- */

type HomeRouteProps = {
  exitSelected: string | null
  homeEnter: 'idle' | 'arriving' | 'done'
  onOpen: (event: MouseEvent<HTMLAnchorElement>, project: Project) => void
}

function HomeRoute({ exitSelected, homeEnter, onOpen }: HomeRouteProps) {
  return (
    <div
      className="home-route"
      data-phase={exitSelected ? 'exiting' : 'idle'}
      data-enter={homeEnter}
    >
      <main id="top" className="page-shell">
        <header className="intro-block">
          <p className="name reveal" style={{ '--delay': '0ms' } as CSSProperties}>
            Tomás Katzenelson
          </p>

          <div className="intro-copy">
            <p className="reveal" style={{ '--delay': '120ms' } as CSSProperties}>
              Diseño y construyo software con criterio. Me interesan las interfaces
              silenciosas, los sistemas que ordenan el caos y esos detalles que hacen que
              algo se sienta <em>inevitable</em>.
            </p>
            <p className="reveal" style={{ '--delay': '240ms' } as CSSProperties}>
              Trabajo entre producto, código y automatización. A veces sale una herramienta
              útil; otras veces, una muy buena excusa para aprender algo.
            </p>
          </div>

          <div
            className="overview-grid reveal"
            style={{ '--delay': '360ms' } as CSSProperties}
            aria-label="Resumen"
          >
            <section>
              <p className="section-label">Haciendo</p>
              <a className="text-link" href="#projects">
                Interfaces y sistemas
              </a>
              <p className="muted">Diseño, prototipos y código.</p>
            </section>
            <section>
              <p className="section-label">Proyectos</p>
              <a className="text-link" href="#projects">
                {projects.length} carpetas
              </a>
              <p className="muted">Trabajo elegido, no todo.</p>
            </section>
            <section>
              <p className="section-label">Archivo</p>
              <a className="text-link" href="#projects">
                Experimentos
              </a>
              <p className="muted">Movimiento, sistemas y pruebas.</p>
            </section>
          </div>
        </header>
      </main>

      <footer
        id="projects"
        className="project-footer reveal"
        style={{ '--delay': '480ms' } as CSSProperties}
        aria-label="Proyectos seleccionados"
      >
        <h1 className="sr-only">Proyectos seleccionados</h1>
        <div
          className="folder-stack"
          style={{ '--folder-count': projects.length } as CSSProperties}
        >
          {projects.map((project, index) => {
            const isSelected = exitSelected === project.id
            const exitOrder = exitSelected
              ? projects
                  .filter((item) => item.id !== exitSelected)
                  .findIndex((item) => item.id === project.id)
              : 0
            const style: FolderStyle = {
              '--folder': project.color,
              '--folder-index': index,
              '--folder-count': projects.length,
              '--exit-delay': `${Math.max(0, exitOrder) * 20}ms`,
            }

            return (
              <article
                key={project.id}
                className="folder-group"
                data-selected={isSelected}
                data-project-id={project.id}
                style={style}
              >
                <div className="folder-shell">
                  <div className="folder-back" />
                  <div className="folder-paper" />
                  <div className="folder-cast" />
                  <div className="folder-cover">
                    <div className="folder-cover-face folder-cover-front">
                      <span className="folder-index">
                        Proyecto {project.number} <span aria-hidden="true">↗</span>
                      </span>
                    </div>
                  </div>
                </div>
                <a
                  className="folder-link"
                  href={`/projects/${project.id}`}
                  onClick={(event) => onOpen(event, project)}
                  aria-label={`Abrir proyecto ${project.title}`}
                >
                  <FolderTab project={project} />
                </a>
              </article>
            )
          })}
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Picker — behaviour contract from PICKER.md, expressed in React.
   ------------------------------------------------------------------------- */

type PickerProps = {
  current: number
  onSelect: (index: number) => void
  onReplay: () => void
}

function Picker({ current, onSelect, onReplay }: PickerProps) {
  const pickerRef = useRef<HTMLElement>(null)
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([])
  const [box, setBox] = useState({ left: 0, width: 0 })
  const [ready, setReady] = useState(false)

  const measure = useCallback(() => {
    const el = itemsRef.current[current]
    if (el) setBox({ left: el.offsetLeft, width: el.offsetWidth })
  }, [current])

  useLayoutEffect(measure, [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  // The slide is enabled only after first paint, so load doesn't animate.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <nav
      className="proto-picker"
      aria-label="Prototype variants"
      ref={pickerRef}
      data-ready={ready ? '' : undefined}
    >
      <span
        className="proto-picker-highlight"
        aria-hidden="true"
        style={{ width: box.width, transform: `translateX(${box.left}px)` }}
      />
      {VARIANTS.map((variant, index) => (
        <button
          key={variant.id}
          className="proto-picker-item"
          ref={(el) => {
            itemsRef.current[index] = el
          }}
          data-active={index === current ? '' : undefined}
          aria-current={index === current ? 'true' : undefined}
          onClick={() => onSelect(index)}
        >
          {variant.name}
        </button>
      ))}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button
        className="proto-picker-item proto-picker-replay"
        aria-label="Replay animation (R)"
        onClick={onReplay}
      >
        ↻
      </button>
    </nav>
  )
}

/* ---------------------------------------------------------------------------
   Harness
   ------------------------------------------------------------------------- */

function Harness() {
  const [current, setCurrent] = useState(() => {
    const raw = parseInt(new URLSearchParams(window.location.search).get('v') ?? '', 10)
    return raw >= 1 && raw <= VARIANTS.length ? raw - 1 : DEFAULT_VARIANT
  })
  const variant = VARIANTS[current]

  const [route, setRoute] = useState<Route>({ kind: 'home' })
  const [exitSelected, setExitSelected] = useState<string | null>(null)
  const [opening, setOpening] = useState<Opening | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [homeEnter, setHomeEnter] = useState<'idle' | 'arriving' | 'done'>('idle')
  const [xfade, setXfade] = useState<{ route: Route; y: number } | null>(null)

  const [forceReduced, setForceReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [controlsOpen, setControlsOpen] = useState(true)
  const [stageKey, setStageKey] = useState(0)

  const stageRef = useRef<HTMLDivElement>(null)
  const folderRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const cancelPending = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }, [])

  const schedule = (callback: () => void, delay: number) => {
    timers.current.push(window.setTimeout(callback, delay))
  }

  useEffect(() => cancelPending, [cancelPending])

  /* Keep the URL honest so a reload lands on the same entry. */
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('v', String(current + 1))
    window.history.replaceState(null, '', url)
  }, [current])

  const resetScene = useCallback(
    (toHome: boolean) => {
      cancelPending()
      unlockScroll()
      setExitSelected(null)
      setOpening(null)
      setLeaving(false)
      setSwapping(false)
      setXfade(null)
      setHomeEnter('idle')
      if (toHome) setRoute({ kind: 'home' })
      setStageKey((n) => n + 1)
    },
    [cancelPending],
  )

  /* Switching entries is instant: state is cleared and the stage re-mounts,
     but nothing about the swap itself animates. */
  const selectVariant = (index: number) => {
    if (index === current || index < 0 || index >= VARIANTS.length) return
    resetScene(false)
    setCurrent(index)
  }

  const endOpening = () => {
    setOpening(null)
    unlockScroll()
  }

  const jumpToCase = (project: Project) => {
    scrollToTop()
    unlockScroll()
    flushSync(() => {
      setExitSelected(null)
      setOpening(null)
      setSwapping(false)
      setLeaving(false)
      setRoute({ kind: 'case', slug: project.id })
    })
  }

  /* CHANGE 5b: the reduced-motion route change dissolves instead of cutting. */
  const crossFadeTo = (next: Route) => {
    cancelPending()
    const y = Math.round(window.scrollY)
    flushSync(() => {
      setXfade({ route, y })
      setExitSelected(null)
      setOpening(null)
      setSwapping(false)
      setLeaving(false)
      setRoute(next)
    })
    scrollToTop()
    unlockScroll()
    schedule(() => setXfade(null), 160)
  }

  /* One place decides what a reduced-motion navigation does. */
  const reducedNavigate = (next: Route) => {
    if (variant.id === 'all') {
      crossFadeTo(next)
      return
    }
    // Baseline: production's hard cut.
    if (next.kind === 'case') {
      const project = projects.find((item) => item.id === next.slug)
      if (project) jumpToCase(project)
      return
    }
    cancelPending()
    unlockScroll()
    flushSync(() => {
      setExitSelected(null)
      setOpening(null)
      setLeaving(false)
      setSwapping(false)
      setHomeEnter('idle')
      setRoute({ kind: 'home' })
    })
    scrollToTop()
  }

  /* Open from the pile: wind-up, throw, land, then the cover breaks free. */
  const openFromPile = (project: Project) => {
    cancelPending()
    if (forceReduced) {
      reducedNavigate({ kind: 'case', slug: project.id })
      return
    }

    const t = readTimings(stageRef.current)
    setExitSelected(project.id)
    lockScroll()

    schedule(() => {
      const sourceGroup = document.querySelector<HTMLElement>(
        `.folder-group[data-project-id="${project.id}"]`,
      )
      if (!sourceGroup) {
        jumpToCase(project)
        return
      }

      const source = rectData(sourceGroup.getBoundingClientRect())
      scrollToTop()

      flushSync(() => {
        setRoute({ kind: 'case', slug: project.id })
        setExitSelected(null)
        setOpening({ project, source, target: null, phase: 'closed' })
      })

      const folder = folderRef.current
      if (!folder) {
        endOpening()
        return
      }

      const rect = folder.getBoundingClientRect()
      const target: Rect = {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: Math.min(rect.height, window.innerHeight * 1.35),
      }

      flushSync(() => setOpening((c) => (c ? { ...c, target } : c)))
      void document.documentElement.offsetHeight
      flushSync(() => setOpening((c) => (c ? { ...c, phase: 'opening' } : c)))

      schedule(() => {
        setOpening((c) => (c ? { ...c, phase: 'landed' } : c))
        schedule(endOpening, landedAfter(t))
      }, t.travel)
    }, t.windUp)
  }

  /* File to file: shut, shove off to the left, beat, rise. */
  const swapFile = (project: Project) => {
    cancelPending()
    if (forceReduced) {
      reducedNavigate({ kind: 'case', slug: project.id })
      return
    }

    const t = readTimings(stageRef.current)
    setLeaving(false)
    setSwapping(true)
    lockScroll()

    schedule(() => {
      scrollToTop()
      flushSync(() => {
        setSwapping(false)
        setRoute({ kind: 'case', slug: project.id })
        setOpening({ project, source: null, target: null, phase: 'rising' })
      })

      schedule(() => {
        setOpening((c) => (c ? { ...c, phase: 'landed' } : c))
        schedule(endOpening, landedAfter(t))
      }, t.beat + t.rise)
    }, t.shut + t.shove)
  }

  /* Back to the index: shut, shove off to the right, beat, drawer rolls in. */
  const goHome = () => {
    cancelPending()
    if (route.kind !== 'case') return
    if (forceReduced) {
      reducedNavigate({ kind: 'home' })
      return
    }

    const t = readTimings(stageRef.current)
    setOpening(null)
    setSwapping(false)
    document.documentElement.style.setProperty('--leave-y', Math.round(window.scrollY) + 'px')
    setLeaving(true)
    lockScroll()

    schedule(() => {
      scrollToTop()
      document.documentElement.style.removeProperty('--leave-y')
      flushSync(() => {
        setLeaving(false)
        setRoute({ kind: 'home' })
        setHomeEnter('arriving')
      })
      schedule(() => {
        setHomeEnter('done')
        unlockScroll()
        scrollToPile()
      }, t.beat + t.arrive)
    }, t.shut + t.shove)
  }

  /*
   * CHANGE 6, made reproducible. Starts the file-to-file exit and cancels it
   * 45% into the shove — the exact moment production's `@keyframes ... both`
   * drops and teleports the folder back to centre.
   */
  const interruptExit = () => {
    cancelPending()
    if (route.kind !== 'case' || forceReduced) return
    const t = readTimings(stageRef.current)
    setLeaving(false)
    setSwapping(true)
    lockScroll()
    schedule(() => {
      setSwapping(false)
      unlockScroll()
    }, t.shut + t.shove * 0.45)
  }

  /* Replay: back to the pile, then run the signature open sequence. A plain
     function, not a useCallback — it has to close over the latest openFromPile
     so it always runs the active entry's timings. */
  const replay = () => {
    resetScene(true)
    window.requestAnimationFrame(() => {
      scrollToPile()
      timers.current.push(
        window.setTimeout(() => {
          openFromPile(projects[0])
        }, 260),
      )
    })
  }

  const navigateToCase = (event: MouseEvent<HTMLAnchorElement>, project: Project) => {
    if (!isPlainPrimaryClick(event)) return
    event.preventDefault()
    if (route.kind === 'case') {
      if (project.id === route.slug) return
      swapFile(project)
      return
    }
    openFromPile(project)
  }

  const navigateHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainPrimaryClick(event)) return
    event.preventDefault()
    goHome()
  }

  /* Keys. No dependency list, so the handler always sees fresh state. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.isContentEditable) return
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const num = parseInt(event.key, 10)
      if (num >= 1 && num <= VARIANTS.length) {
        selectVariant(num - 1)
      } else if (event.key === 'ArrowRight') {
        selectVariant((current + 1) % VARIANTS.length)
      } else if (event.key === 'ArrowLeft') {
        selectVariant((current - 1 + VARIANTS.length) % VARIANTS.length)
      } else if (event.key === 'r' || event.key === 'R') {
        replay()
      } else if (event.key === 'h' || event.key === 'H') {
        setControlsOpen((open) => !open)
      } else {
        return
      }
      event.preventDefault()
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const activeProject =
    route.kind === 'case' ? projects.find((item) => item.id === route.slug) ?? null : null
  const nextOf = (p: Project) =>
    projects[(projects.findIndex((item) => item.id === p.id) + 1) % projects.length]

  const renderRoute = (r: Route, live: boolean): ReactNode => {
    if (r.kind === 'case') {
      const project = projects.find((item) => item.id === r.slug)
      if (!project) return null
      return (
        <ProjectCase
          key={project.id}
          project={project}
          folderRef={live ? folderRef : undefined}
          openPhase={live && opening?.project.id === project.id ? opening.phase : null}
          leaving={live && leaving}
          swapping={live && swapping}
          onNavigate={live ? navigateToCase : () => {}}
          onIndex={live ? navigateHome : () => {}}
        />
      )
    }
    return (
      <HomeRoute
        exitSelected={live ? exitSelected : null}
        homeEnter={live ? homeEnter : 'done'}
        onOpen={live ? navigateToCase : () => {}}
      />
    )
  }

  return (
    <>
      <div
        className="proto-stage"
        ref={stageRef}
        data-variant={variant.id}
        data-force-reduced={forceReduced ? '' : undefined}
      >
        <div key={`${variant.id}-${stageKey}`}>
          {renderRoute(route, true)}

          {opening && opening.source && opening.phase !== 'landed' && (
            <TravellingFolder opening={opening} />
          )}

          {xfade && (
            <div
              className="proto-xfade"
              aria-hidden="true"
              style={{ '--proto-leave-y': `${xfade.y}px` } as CSSProperties}
            >
              {renderRoute(xfade.route, false)}
            </div>
          )}
        </div>
      </div>

      {controlsOpen && (
        <div className="proto-controls" aria-label="Controles del prototipo">
          <button onClick={replay} type="button" title="Abrir un expediente desde la pila (R)">
            Abrir
          </button>
          <button
            onClick={() => activeProject && swapFile(nextOf(activeProject))}
            disabled={!activeProject}
            type="button"
            title="Pasar al expediente siguiente"
          >
            Siguiente
          </button>
          <button
            onClick={goHome}
            disabled={!activeProject}
            type="button"
            title="Volver al índice"
          >
            Índice
          </button>
          <button
            onClick={interruptExit}
            disabled={!activeProject || forceReduced}
            type="button"
            title="Arranca la salida y la cancela a mitad de vuelo"
          >
            Interrumpir
          </button>
          <label title="Simular prefers-reduced-motion sin tocar el sistema operativo">
            <input
              type="checkbox"
              checked={forceReduced}
              onChange={(event) => {
                resetScene(true)
                setForceReduced(event.target.checked)
              }}
            />
            Reducido
          </label>
        </div>
      )}

      <Picker current={current} onSelect={selectVariant} onReplay={replay} />
    </>
  )
}

createRoot(document.getElementById('proto-root')!).render(<Harness />)
