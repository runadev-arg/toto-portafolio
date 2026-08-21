import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  Fragment,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import Lenis from 'lenis'

type Project = {
  id: string
  title: string
  number: string
  year: string
  status: string
  summary: string
  description: string
  role: string
  stack: string
  color: string
  context: string
  problem: string
  response: string
  contribution: string
  outcome: string
  artifacts: [string, string, string]
}

const projects: Project[] = [
  {
    id: 'runa',
    title: 'Runa',
    number: '01',
    year: '2026',
    status: 'En construcción',
    summary:
      'Un sistema de trabajo que toma una intención medio borrosa y la empuja hasta que existe.',
    description:
      'Runa organiza contexto, decisiones y entregables sin convertir el trabajo en administración del trabajo. Menos ceremonia, más cosas terminadas.',
    role: 'Producto, diseño y desarrollo',
    stack: 'TypeScript, React, automatización',
    color: '#eee3cf',
    context:
      'Los proyectos complejos suelen perder energía entre documentos dispersos, decisiones sin dueño y tareas que nacen antes de entender el problema.',
    problem:
      'La mayoría de las herramientas registra actividad, pero no conserva la intención que explica por qué algo importa ni qué condición permite darlo por terminado.',
    response:
      'Diseñé un flujo que convierte una intención en contexto, decisiones y entregables verificables. Cada paso reduce ambigüedad sin agregar ceremonia.',
    contribution:
      'Definí el modelo de producto, la arquitectura de interacción y el prototipo funcional; también diseñé el lenguaje visual y las reglas de automatización.',
    outcome:
      'Un espacio de trabajo más tranquilo donde el estado de un proyecto se entiende en segundos y la conversación vuelve a estar cerca del resultado.',
    artifacts: ['Intención', 'Decisión', 'Entrega'],
  },
  {
    id: 'atlas',
    title: 'Atlas',
    number: '02',
    year: '2025—26',
    status: 'Interno',
    summary:
      'Un mapa de todo lo que una empresa da por sabido y nunca escribió en ningún lado.',
    description:
      'Atlas junta el conocimiento que vive en cabezas, chats y archivos sueltos, y lo deja consultable sin obligar a nadie a mantener una wiki.',
    role: 'Investigación, modelo y diseño',
    stack: 'Grafos, búsqueda, TypeScript',
    color: '#ebdbc2',
    context:
      'Cada equipo acumula acuerdos, atajos y advertencias que sólo existen en la memoria de quien estuvo ahí cuando pasó.',
    problem:
      'Las wikis envejecen mal porque piden trabajo extra. Al mes de escritas ya nadie confía en ellas, y volver a preguntar sale más barato que leerlas.',
    response:
      'Atlas no pide que escribas: observa dónde ya quedó registrada una decisión y la conecta con quién la tomó y qué la volvió necesaria.',
    contribution:
      'Modelé el grafo de conocimiento, diseñé la búsqueda por pregunta en vez de por palabra y armé el prototipo con datos reales.',
    outcome:
      'Menos preguntas repetidas y un lugar donde una decisión vieja se puede entender sin tener que encontrar a la persona que estuvo ahí.',
    artifacts: ['Rastrear', 'Conectar', 'Responder'],
  },
  {
    id: 'relay',
    title: 'Relay',
    number: '03',
    year: '2026',
    status: 'Privado',
    summary:
      'Una capa de coordinación para que tareas, agentes y personas no se pisen entre sí.',
    description:
      'Un tablero silencioso que mueve cada asunto hacia la persona —o sistema— que mejor puede resolverlo y conserva la historia sin llenar todo de ruido.',
    role: 'Dirección de producto e interfaz',
    stack: 'React, eventos, agentes',
    color: '#e1d5c0',
    context:
      'Cuando varias personas y agentes trabajan a la vez, el verdadero cuello de botella deja de ser la ejecución y pasa a ser la coordinación.',
    problem:
      'Las tareas se duplicaban, las respuestas llegaban fuera de contexto y nadie podía distinguir entre una espera normal y un bloqueo real.',
    response:
      'Relay asigna cada asunto a un único responsable, registra los relevos y muestra solamente las excepciones que requieren atención humana.',
    contribution:
      'Dirigí el concepto, diseñé el sistema de estados y construí la interfaz de eventos, presencia y traspaso de responsabilidad.',
    outcome:
      'Menos colisiones entre procesos y una historia legible de quién hizo qué, por qué y cuál es el próximo movimiento.',
    artifacts: ['Detectar', 'Asignar', 'Confirmar'],
  },
  {
    id: 'archivo',
    title: 'Archivo',
    number: '04',
    year: '2025—26',
    status: 'Siempre abierto',
    summary:
      'Experimentos chicos sobre interfaces, movimiento y cosas que quizá no necesitaban una web.',
    description:
      'Un cajón para prototipos, animaciones y obsesiones visuales. Algunas ideas se convierten en productos; otras quedan ahí haciendo compañía.',
    role: 'Diseño y código creativo',
    stack: 'CSS, Canvas, Web APIs',
    color: '#decdb1',
    context:
      'Las ideas visuales pequeñas suelen desaparecer dentro de proyectos grandes antes de que puedan demostrar si tienen algo interesante.',
    problem:
      'Faltaba un lugar deliberadamente liviano para probar movimiento, tipografía y comportamiento sin justificar de antemano una aplicación completa.',
    response:
      'Armé un archivo vivo de estudios breves: cada pieza conserva su pregunta original, el prototipo y una nota sobre lo aprendido.',
    contribution:
      'Diseñé y programé cada experimento, además de crear el formato de catalogación y las reglas para decidir qué vale la pena continuar.',
    outcome:
      'Una biblioteca reutilizable de gestos, transiciones y mecanismos que luego alimenta trabajos de producto más grandes.',
    artifacts: ['Pregunta', 'Prueba', 'Hallazgo'],
  },
  {
    id: 'vera',
    title: 'Vera',
    number: '05',
    year: '2025',
    status: 'Archivado',
    summary:
      'Una lectora que discute lo que escribís en vez de felicitarte por haberlo escrito.',
    description:
      'Vera busca el punto débil de un texto: el salto lógico, el dato sin fuente, la frase que suena bien y no dice nada.',
    role: 'Concepto, prompts y producto',
    stack: 'LLM, evaluación, React',
    color: '#d3c5b0',
    context:
      'Escribir solo tiene un problema silencioso: no hay nadie que te marque el lugar donde el argumento se cae.',
    problem:
      'Casi todas las herramientas de escritura corrigen la superficie y elogian el resto. Eso mejora la prosa y deja intacto el razonamiento.',
    response:
      'Vera lee buscando la objeción más fuerte y la escribe entera, con el fragmento exacto que la provoca. No sugiere: contradice.',
    contribution:
      'Definí el criterio de objeción útil, construí el set de evaluación para medir cuándo el modelo era duro de más y diseñé la interfaz de disenso.',
    outcome:
      'Textos que aguantan mejor la lectura ajena, y un método reutilizable para pedirle a un modelo que no sea complaciente.',
    artifacts: ['Leer', 'Objetar', 'Reescribir'],
  },
  {
    id: 'pulso',
    title: 'Pulso',
    number: '06',
    year: '2024—25',
    status: 'En pausa',
    summary:
      'Medir cómo está un equipo sin convertirlo en otra encuesta que nadie contesta.',
    description:
      'Una pregunta por semana, treinta segundos, y una devolución que el equipo puede ver. Si deja de servir, se apaga solo.',
    role: 'Producto y diseño',
    stack: 'React, series temporales',
    color: '#cfbda1',
    context:
      'Los problemas de equipo se ven tarde: cuando alguien renuncia ya llevaba meses avisando de maneras que nadie estaba mirando.',
    problem:
      'Las encuestas de clima llegan cada seis meses, tardan veinte minutos y terminan en un informe que nadie devuelve. La gente deja de contestarlas por buenas razones.',
    response:
      'Pulso pregunta poco y seguido, muestra la tendencia en vez del número suelto y le devuelve al equipo lo que el equipo respondió.',
    contribution:
      'Elegí qué se mide y qué deliberadamente no, diseñé la lectura de tendencia y escribí las reglas para que la herramienta se calle cuando no aporta.',
    outcome:
      'Conversaciones que arrancan antes, con un dato compartido adelante en vez de una sospecha de alguien.',
    artifacts: ['Preguntar', 'Comparar', 'Devolver'],
  },
  {
    id: 'senal',
    title: 'Señal',
    number: '07',
    year: '2025',
    status: 'Prototipo',
    summary:
      'Un monitor de cambios para enterarse de lo importante sin vivir mirando dashboards.',
    description:
      'Observa fuentes dispersas, elimina repetición y deja una señal breve cuando algo merece atención. El resto del tiempo, desaparece.',
    role: 'Concepto, UX y prototipo',
    stack: 'Feeds, clasificación, notificaciones',
    color: '#c2b59f',
    context:
      'La información operativa estaba repartida entre fuentes con ritmos distintos y obligaba a revisar paneles incluso cuando nada había cambiado.',
    problem:
      'Cada alerta competía por atención con la misma intensidad. El volumen hacía que las novedades verdaderamente importantes llegaran tarde.',
    response:
      'Señal compara cambios, agrupa repeticiones y decide cuándo una variación cruza el umbral que justifica interrumpir a una persona.',
    contribution:
      'Definí el criterio de relevancia, el modelo de resumen y un prototipo de notificaciones progresivas con explicaciones inspeccionables.',
    outcome:
      'Un monitor que permanece en silencio por defecto y hace visible tanto el cambio como el motivo por el que merece atención.',
    artifacts: ['Observar', 'Filtrar', 'Avisar'],
  },
  {
    id: 'tinta',
    title: 'Tinta',
    number: '08',
    year: '2024',
    status: 'Cerrado',
    summary:
      'Un editor que se borra a sí mismo: la interfaz desaparece a medida que escribís.',
    description:
      'Todo control se esconde apenas empezás. Volvés a verlos cuando parás, y no antes. El texto es lo único que queda en pantalla.',
    role: 'Diseño y desarrollo',
    stack: 'CSS, contenteditable, Web APIs',
    color: '#bdab8f',
    context:
      'Los editores modernos rodean el texto de barras, menús y contadores que compiten con la única cosa que importa.',
    problem:
      'Los modos «sin distracciones» se activan a mano, así que hay que acordarse de querer concentrarse justo antes de concentrarse.',
    response:
      'Tinta usa el ritmo de tecleo como señal: mientras escribís, la interfaz se retira sola; cuando dudás, vuelve sin que la pidas.',
    contribution:
      'Diseñé la curva de aparición y retirada, resolví el manejo de foco y selección, y ajusté la tipografía para lectura larga.',
    outcome:
      'Una pantalla que acompaña el ritmo de escritura en vez de interrumpirlo, y un patrón de interfaz que sigo reusando.',
    artifacts: ['Escribir', 'Esconder', 'Volver'],
  },
]

/*
 * The folder is thrown up the desk and only then falls open. It winds up first
 * (`swap`), skids to a stop under friction (`travel`), lands, and only then does
 * the cover break free (`flipDelay`). The copy that travels is shut the whole
 * way: what opens is the real file, over text that was printed on the sheet
 * before it ever left the pile.
 */
const OPEN = {
  /*
   * The pile has to be gone before the desk is. The last jacket leaves at
   * exitStagger * (count - 1) + --exit, and the home route is unmounted at
   * windUp — so that sum has to fit inside it. At 60ms and 560ms it did not:
   * the bottom folder was 41% through a 222px drop, still half on screen, when
   * the whole route blinked out. Three of them popped.
   */
  exitStagger: 20,
  windUp: 460,
  travel: 700,
  flipDelay: 110,
  flip: 1020,
  // The headline waits for the swinging cover to go edge-on before it lands, so
  // the phase has to outlive the flip by that reveal — end it any earlier and
  // the headline is cut off half-played.
  reveal: 620,
  // The per-line delay in the CSS. Duplicated as `--line-stagger` there; the
  // end-of-sequence timer below is wrong the moment the two disagree.
  lineStagger: 70,
  // File to file: the open one shuts over what you were reading, the closed
  // folder is pushed off the desk, and the next comes up from under the fold.
  // The first two beats are the same `shut` and `shove` as the way back to the
  // index — one file leaving the desk is one gesture, whichever way it exits.
  rise: 620,
  // Going back, in two separate moves: the file shuts and is shoved off the
  // desk to the right; only once it is gone does the drawer come in from the
  // left and settle. `beat` is the empty desk between them — take it out and
  // the two moves read as one crossfade.
  shut: 560,
  shove: 620,
  beat: 120,
  arrive: 700,

  /*
   * When the last thing on the page stops moving. The headline does not wait
   * for the cover to finish -- it starts when the panel goes edge-on, 66% of
   * the way through the flip, and staggers per line -- so adding the full flip
   * to the full reveal overshoots the real end, and every one of those
   * milliseconds is scroll the page has taken away from you for nothing.
   * The .66 is mirrored in the .case-line animation-delay; move one, move both.
   */
  landed() {
    return this.flipDelay + this.flip * 0.66 + this.lineStagger + this.reveal
  },
} as const

type Route = { kind: 'home' } | { kind: 'case'; slug: string }
type ExitState = { selected: string } | null
type OpenPhase = 'closed' | 'opening' | 'rising' | 'landed'

type Rect = { top: number; left: number; width: number; height: number }

type Opening = {
  project: Project
  // Only the file thrown up from the pile travels, and only that one needs
  // geometry; the one coming up from under the fold rises where it already lies.
  source: Rect | null
  target: Rect | null
  phase: OpenPhase
}

/* What a folder is, as opposed to where it is lying. See folderVars(). */
type FolderVars = {
  '--folder': string
  '--folder-count': number
  '--tab-cut': number
  '--tab-cut-narrow': number
  '--shade': number
  '--leaf-a-x': string
  '--leaf-a-w': string
  '--leaf-a-h': string
  '--leaf-b-x': string
  '--leaf-b-w': string
  '--leaf-b-h': string
}

/* And where it is lying: its place in the pile, and how far off true it landed. */
type FolderStyle = CSSProperties &
  FolderVars & {
    '--folder-index': number
    '--exit-delay': string
    '--jx': string
    '--jy': string
    '--jr': string
  }

type ColorStyle = CSSProperties & FolderVars
type StepStyle = CSSProperties & { '--i': number }

type OverlayStyle = CSSProperties & FolderVars & { '--jr': string }

function routeFromLocation(): Route {
  const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/)
  const slug = match ? decodeURIComponent(match[1]) : null

  if (slug && projects.some((project) => project.id === slug)) {
    return { kind: 'case', slug }
  }

  return { kind: 'home' }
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

/*
 * One list for the session. A MediaQueryList is live -- .matches is re-evaluated
 * on every read, not snapshotted when it is built -- so this still tracks the
 * setting being changed mid-visit.
 *
 * It matters because of where this is called from: the first line of the decrypt
 * hover handler, which runs once per character the pointer crosses. Every one of
 * those was parsing the query string and allocating a list object to read one
 * boolean off it. Built on first use rather than at module scope so nothing
 * touches window at import time.
 */
let reduceMotion: MediaQueryList | null = null

function prefersReducedMotion() {
  reduceMotion ??= window.matchMedia('(prefers-reduced-motion: reduce)')
  return reduceMotion.matches
}

/*
 * html carries `scroll-behavior: smooth` for the anchor links, and a plain
 * scrollTo would inherit it — which leaves the page still gliding while the
 * next line measures the folder it is going to fly to, off by however far the
 * scroll had left to go.
 */
/*
 * One smooth-scroll instance for the whole app, at module scope rather than in
 * state: the navigation helpers below run outside React's render and all of
 * them have to reach it. Lenis keeps its own idea of where the page is, so
 * anything that moves or freezes the document has to tell it, or it glides back
 * to wherever the wheel had aimed it the moment it is let go.
 */
let smoothScroll: Lenis | null = null

/*
 * Reduced motion means gentler, not absent. Rather than replacing the viewport
 * in a single frame -- which is the MOST jarring version of a change, not the
 * least -- the outgoing page is snapshotted, held on top and dissolved. Only
 * the reduced-motion paths use this; the full choreography is its own answer.
 */
function crossFadeRoute() {
  const leaving = document.querySelector('.case-page, .home-route')
  if (!leaving) return
  const shell = document.createElement('div')
  shell.className = 'route-crossfade'
  shell.setAttribute('aria-hidden', 'true')
  // The clone starts at the top of the document; give it back whatever was
  // scrolled away or the fade shows a part of the page nobody was looking at.
  shell.style.setProperty('--crossfade-y', Math.round(window.scrollY) + 'px')
  shell.appendChild(leaving.cloneNode(true))
  document.body.appendChild(shell)
  window.setTimeout(() => shell.remove(), 200)
}

function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  // force: this runs while the page is stopped for a transition.
  smoothScroll?.scrollTo(0, { immediate: true, force: true })
}

function lockScroll() {
  document.documentElement.style.overflow = 'hidden'
  smoothScroll?.stop()
}

function unlockScroll() {
  document.documentElement.style.overflow = ''
  smoothScroll?.start()
}

/*
 * Encrypted text, after Inspira UI's component of the same name: characters
 * churn through a charset and land back on the letter underneath. Theirs
 * decodes a whole line left to right on a timer. Here the cursor is the decode
 * head instead -- only the character you are actually over churns, so sweeping
 * a word decodes it letter by letter at whatever speed your hand moves, and
 * standing still on one letter churns only that letter.
 *
 * It writes to the DOM directly rather than through React state. A paragraph is
 * around two hundred spans, and re-rendering all of them every forty
 * milliseconds to change one of them is how a page drops frames for no reason.
 *
 * Every churning character is frozen at its own width for the duration. Random
 * glyphs are not the width of the ones they replace, and without the freeze the
 * rest of the line shuffles sideways under the pointer -- which also drags the
 * target out from under it and makes the effect chase itself.
 */
const DECRYPT = {
  flip: 40,
  frames: 6,
  charset:
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?',
} as const

/*
 * Reading a character's own width is a forced layout of the WHOLE document --
 * Blink has no partial answer for getBoundingClientRect -- and it was being paid
 * once per character the pointer crossed. Measured at 1.98ms per character on
 * this page, so a hand sweeping one line of the intro spent 40-120ms with the
 * main thread blocked. Worse, layout is always dirty when it runs: the churn
 * writes textContent every forty milliseconds and the release writes three
 * inline properties, so each hover forced the layout the last one invalidated.
 *
 * The measurement is a property of the glyph in its box, so it is taken once and
 * kept. Two things can move it, and both bump the generation rather than trying
 * to repair single entries: a resize, which is also what browser zoom fires, and
 * the real face landing over the fallback -- @fontsource ships font-display:
 * swap, so an early hover can measure Arial and pin Arial's width to a glyph
 * that is about to become IBM Plex.
 */
const widths = new WeakMap<HTMLElement, { gen: number; px: string }>()
let widthGen = 0
let widthWatched = false

function pinnedWidth(char: HTMLElement) {
  if (!widthWatched) {
    widthWatched = true
    const bump = () => {
      widthGen++
    }
    window.addEventListener('resize', bump, { passive: true })
    void document.fonts.ready.then(bump)
  }
  const hit = widths.get(char)
  if (hit && hit.gen === widthGen) return hit.px
  const px = `${char.getBoundingClientRect().width}px`
  widths.set(char, { gen: widthGen, px })
  return px
}

/* One span per character, so a pointer can address them one at a time, inside
   one span per word that refuses to break. The word wrapper is not decoration:
   a character pinned to its own width is an atomic inline box, and a line is
   allowed to break either side of one of those, so without it the browser
   re-wraps mid-word and throws whole words onto the line above. Spaces stay
   bare text nodes between the words -- the only breaks left, as before. */
function splitChars(node: ReactNode, path = 'c'): ReactNode {
  if (typeof node === 'string') {
    return node.split(/( )/).map((piece, index) => {
      if (piece === '') return null
      if (piece === ' ') return <Fragment key={`${path}-${index}`}> </Fragment>
      return (
        <span className="decrypt-word" key={`${path}-${index}`}>
          {piece.split('').map((char, at) => (
            <span className="decrypt-char" data-c={char} key={at}>
              {char}
            </span>
          ))}
        </span>
      )
    })
  }
  if (Array.isArray(node)) {
    return node.map((child, index) => (
      <Fragment key={`${path}-${index}`}>{splitChars(child, `${path}-${index}`)}</Fragment>
    ))
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return cloneElement(node, undefined, splitChars(node.props.children, `${path}e`))
  }
  return node
}

/*
 * splitChars is pure and the copy is literals, so the same string can hand back
 * the same element tree forever. That buys more than skipping the split: React
 * bails out of a subtree whose element is identical to last render's, so the
 * three hundred-odd character spans under a cached line stop being reconciled at
 * all. The index re-renders once mid-navigation -- setExitState, on the click --
 * and that render was rebuilding every span on the page in order to change a
 * data attribute on eight folders, on the exact frame the pile starts dropping.
 *
 * Only strings are cached. The one line carrying an <em> arrives as a fresh
 * array every render and falls through untouched.
 */
const splitCache = new Map<string, ReactNode>()

function splitCached(node: ReactNode): ReactNode {
  if (typeof node !== 'string') return splitChars(node)
  let made = splitCache.get(node)
  if (made === undefined) {
    made = splitChars(node)
    splitCache.set(node, made)
  }
  return made
}

function DecryptedText({ children }: { children: ReactNode }) {
  const face = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = face.current
    if (!root) return

    const churning = new Map<HTMLElement, number>()
    let ticker: number | null = null

    const release = (char: HTMLElement) => {
      char.textContent = char.dataset.c ?? ''
      char.style.display = ''
      char.style.width = ''
      char.style.textAlign = ''
      churning.delete(char)
    }

    const tick = () => {
      churning.forEach((left, char) => {
        if (left <= 1) {
          release(char)
          return
        }
        churning.set(char, left - 1)
        char.textContent = DECRYPT.charset[Math.floor(Math.random() * DECRYPT.charset.length)]
      })
      if (churning.size === 0 && ticker !== null) {
        window.clearInterval(ticker)
        ticker = null
      }
    }

    const onOver = (event: PointerEvent) => {
      if (prefersReducedMotion()) return
      const target = event.target
      if (!(target instanceof Element)) return
      const char = target.closest<HTMLElement>('.decrypt-char')
      if (!char || churning.has(char)) return
      // Measured as an inline glyph, then pinned as a box of that exact width.
      char.style.width = pinnedWidth(char)
      char.style.display = 'inline-block'
      char.style.textAlign = 'center'
      churning.set(char, DECRYPT.frames)
      if (ticker === null) ticker = window.setInterval(tick, DECRYPT.flip)
    }

    root.addEventListener('pointerover', onOver)
    return () => {
      root.removeEventListener('pointerover', onOver)
      if (ticker !== null) window.clearInterval(ticker)
      churning.forEach((_, char) => release(char))
    }
  }, [])

  return (
    <span className="decrypt">
      {/* The real line stays in the accessibility tree; only the churn is hidden. */}
      <span className="sr-only">{children}</span>
      <span className="decrypt-face" ref={face} aria-hidden="true">
        {splitCached(children)}
      </span>
    </span>
  )
}

/*
 * Folders are not made one per drawer. They are die-cut in positions — a
 * fifth-cut folder has its tab at one of five places across the top edge, each
 * exactly one fifth of the width, and a box of them repeats every five. What
 * was here before gave every folder a lane of its own, so eight of them marched
 * across in one unbroken diagonal at 134px a step: an arithmetic progression,
 * which is the one thing a drawer of real folders can never be. The repeat is
 * what makes it read as stock instead of as a chart.
 *
 * Nothing collides: the pile steps 60px a folder, so two folders sharing a cut
 * are five steps — 300px — apart, and a tab is 44px tall.
 */
const TAB_CUTS = 5
// Five cuts will not fit across a phone. Half-cut there: left, right, left.
const TAB_CUTS_NARROW = 2

function lane(project: Project) {
  return projects.findIndex((item) => item.id === project.id)
}

/*
 * Nobody drops eight folders on a desk and gets eight parallel edges. Each one
 * lands a few pixels off true, a fraction of a degree out of square, and sits a
 * little high or low depending on how much paper is in it.
 *
 * Hashed off the index rather than Math.random: the pile has to be the same
 * pile on every render. Random would reshuffle the desk under the pointer on
 * any state change — and the pile re-renders on every navigation.
 *
 * splitmix32's finaliser, not the one-line sin(x) * 43758.5453 hash everybody
 * reaches for first. That one was tried: with small integer inputs it barely
 * avalanches, and it handed five of the eight folders the same rotation to
 * within two hundredths of a degree — a pile that was disordered on paper and
 * visibly parallel on screen, which is the exact failure being fixed here.
 */
function jitter(index: number, salt: number) {
  let x = (index * 0x9e3779b9 + salt * 0x85ebca6b) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad) >>> 0
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97) >>> 0
  x = (x ^ (x >>> 15)) >>> 0
  return (x / 4294967296) * 2 - 1
}

/*
 * Everything about a folder that is a property of the folder rather than of
 * where it happens to be sitting: its colour, its cut, and the two sheets
 * poking out of it. All three components render the same object — the pile, the
 * copy thrown across the desk, and the open file — and the throw is a handover
 * between two of them, so any of these that disagreed would be a seam at the
 * frame they swap.
 */
/*
 * Derived entirely from a frozen record in a frozen list, so it is the same
 * object for the life of the page and can be built once. Nobody mutates what
 * comes back: two call sites spread it and two hand it straight to React as a
 * style prop, which React reads and never writes. Those two also get a
 * referentially stable style object out of it, which React short-circuits before
 * it walks the keys.
 */
const folderVarCache = new Map<Project, ColorStyle>()

function folderVars(project: Project): ColorStyle {
  const cached = folderVarCache.get(project)
  if (cached) return cached
  const index = lane(project)
  const vars: ColorStyle = {
    '--folder': project.color,
    '--folder-count': projects.length,
    '--tab-cut': index % TAB_CUTS,
    '--tab-cut-narrow': index % TAB_CUTS_NARROW,
    /*
     * How deep in the pile this folder sits, 0 at the top and 1 at the bottom.
     * The card colours already carry the pile's shading — that is what the ramp
     * IS — but --paper is one value for every folder, so without this the sheet
     * in the bottom folder is as bright as the sheet in the top one. Past about
     * 1.7x the luminance of the surface holding it, a patch stops reading as
     * lit paper and starts reading as a light source; unshaded, the bottom four
     * folders were at 1.71, 1.86, 2.07 and 2.32. One light over one pile.
     */
    '--shade': index / Math.max(1, projects.length - 1),
    // Contents. Two sheets, neither squared to the folder nor to each other.
    '--leaf-a-x': `${18 + jitter(index, 7) * 12}%`,
    '--leaf-a-w': `${34 + jitter(index, 8) * 9}%`,
    '--leaf-a-h': `${6 + jitter(index, 9) * 2}px`,
    '--leaf-b-x': `${56 + jitter(index, 10) * 14}%`,
    '--leaf-b-w': `${22 + jitter(index, 11) * 7}%`,
    '--leaf-b-h': `${4 + jitter(index, 12) * 1.6}px`,
  }
  folderVarCache.set(project, vars)
  return vars
}

function rectData(rect: DOMRect): Rect {
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  }
}

/*
 * Something lying on the sheet that you can push around. Tracking is 1:1 from
 * wherever it was grabbed, the pointer is captured so it keeps following past
 * the element's own edges, and the throw carries its release velocity into a
 * short glide. Grabbing it again mid-glide takes over immediately.
 */
function DeskItem({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, y: 0 })
  const drag = useRef<{
    id: number
    ox: number
    oy: number
    trail: { t: number; x: number; y: number }[]
  } | null>(null)
  const glide = useRef(0)

  // Bounded: the sheet clips its own overflow, so an unclamped throw could shove
  // a card behind the folder edge with no way to get it back.
  const paint = () => {
    const el = ref.current
    if (!el) return
    const limit = 240
    pos.current.x = Math.max(-limit, Math.min(limit, pos.current.x))
    pos.current.y = Math.max(-limit, Math.min(limit, pos.current.y))
    el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) rotate(var(--tilt, 0deg))`
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const el = ref.current
    if (!el) return
    // Stops the browser starting a text selection under the drag.
    event.preventDefault()
    window.cancelAnimationFrame(glide.current)
    // Capture keeps the card following once the pointer leaves its bounds, but a
    // stale pointer id throws — and losing the drag entirely over that would be
    // a worse trade than tracking only while inside the element.
    try {
      el.setPointerCapture(event.pointerId)
    } catch {
      /* no capture: the drag still tracks, it just stops at the edges */
    }
    drag.current = {
      id: event.pointerId,
      ox: event.clientX - pos.current.x,
      oy: event.clientY - pos.current.y,
      trail: [],
    }
    el.dataset.dragging = 'true'
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || event.pointerId !== state.id) return
    pos.current.x = event.clientX - state.ox
    pos.current.y = event.clientY - state.oy
    state.trail.push({ t: event.timeStamp, x: event.clientX, y: event.clientY })
    if (state.trail.length > 5) state.trail.shift()
    paint()
  }

  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || event.pointerId !== state.id) return
    drag.current = null
    if (ref.current) ref.current.dataset.dragging = 'false'

    const { trail } = state
    if (trail.length < 2 || prefersReducedMotion()) return
    const first = trail[0]
    const last = trail[trail.length - 1]
    const elapsed = Math.max(16, last.t - first.t)
    let vx = ((last.x - first.x) / elapsed) * 16
    let vy = ((last.y - first.y) / elapsed) * 16

    const step = () => {
      vx *= 0.93
      vy *= 0.93
      pos.current.x += vx
      pos.current.y += vy
      paint()
      if (Math.abs(vx) + Math.abs(vy) > 0.4) {
        glide.current = window.requestAnimationFrame(step)
      }
    }
    glide.current = window.requestAnimationFrame(step)
  }

  useEffect(() => () => window.cancelAnimationFrame(glide.current), [])

  return (
    <div
      ref={ref}
      className={className}
      data-dragging="false"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {children}
    </div>
  )
}

/*
 * The tab, sitting at whichever of the five cuts this folder was made in — the
 * position is `--tab-cut` on the folder, not on the tab, because the hit area
 * over it has to be cut to the same place and the two must never drift.
 *
 * It lives inside the 3D shell rather than above it. That is the whole of the
 * occlusion: the tab is riveted to the back panel, the cover swings in front of
 * it, and once both are in the same 3D space the cover passes over the name for
 * the middle third of the swing and hands it back — because the geometry says
 * so, not because a rule was written for it. Above the shell, as it was, it
 * floated over a cover that was measurably in front of it.
 *
 * The name is announced by the link's own label, so this is decoration.
 */
function FolderTab({ project }: { project: Project }) {
  return (
    <span className="folder-tab" aria-hidden="true">
      {project.title}
    </span>
  )
}

/*
 * The inside of the front cover. Once open it lies to the left of the spine and
 * stays there. The cover is rotated -180deg and this face another 180deg, which
 * cancels out: it reads unmirrored, and content pinned to its right edge lands
 * next to the spine, the only part still on screen.
 *
 * It is only ever seen on the case page now — the travelling copy hands over
 * before anything opens — but it stays on the copy so both folders are the same
 * object all the way down.
 */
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

/*
 * The travelling folder. It is anchored at the destination and pushed back to
 * the pile with a translate, so the trip itself runs on the compositor; only
 * the size interpolates, and the subtree is four flat planes deep.
 *
 * It never opens. It carries the folder from the pile to the desk with the
 * cover shut and then hands over to the real one, which is standing in exactly
 * the same place wearing exactly the same closed cover — same tab in the same
 * lane, same `.folder-index` in the same corner — so the swap has nothing to
 * see. Every visible difference between the two is a seam at that instant.
 */
function TravellingFolder({ opening }: { opening: Opening }) {
  const { project, source, target, phase } = opening
  if (!source || !target) return null

  const closed = phase === 'closed'
  const style: OverlayStyle = {
    ...folderVars(project),
    top: target.top,
    left: target.left,
    width: closed ? source.width : target.width,
    height: closed ? source.height : target.height,
    transform: closed
      ? `translate3d(${source.left - target.left}px, ${source.top - target.top}px, 0)`
      : 'translate3d(0, 0, 0)',
    /*
     * It leaves the pile as crooked as it was lying there and squares up on the
     * way across, which is what a hand does with a folder it has just pulled
     * out of one. The angle rides on the shell, not on this box: the trip is
     * measured off the real folder's rect, and a rotation up here would inflate
     * that rect by the width of the folder times the sine of the angle — seven
     * pixels of nothing, handed to the copy as if it were size.
     */
    '--jr': closed ? `calc(${jitter(lane(project), 2)} * var(--skew))` : '0deg',
  }

  return (
    <div
      className="travelling-folder"
      data-phase={phase}
      style={style}
      aria-hidden="true"
    >
      <div className="folder-shell">
        <div className="folder-back" />
        <div className="folder-paper" />
        <div className="folder-leaves" />
        <FolderTab project={project} />
        <div className="folder-cast" />
        <div className="folder-cover">
          <div className="folder-cover-face folder-cover-front">
            <span className="folder-index">
              Proyecto {project.number} <span>↗</span>
            </span>
          </div>
          <FolderCoverBack project={project} />
          <div className="folder-cover-edge" />
        </div>
      </div>
    </div>
  )
}

type ProjectCaseProps = {
  project: Project
  folderRef: RefObject<HTMLDivElement | null>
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
  const style = folderVars(project)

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
            <div className="folder-shell">
              <div className="folder-back" />
              <div className="folder-paper" />
              <div className="folder-leaves" />
              <FolderTab project={project} />
              <div className="folder-cast" />
              {/*
                This cover does the opening now, over the sheet below it. It ends
                up open on its spine for good — never removed — and it is shut
                only while the file is still arriving. The front face carries the
                same index as the pile because the travelling copy hands over
                while this face is the one you are looking at.
              */}
              <div className="folder-cover" data-open="true">
                <div className="folder-cover-face folder-cover-front" aria-hidden="true">
                  <span className="folder-index">
                    Proyecto {project.number} <span>↗</span>
                  </span>
                </div>
                <FolderCoverBack project={project} />
                <div className="folder-cover-edge" />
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
                  <DeskItem className="artifact artifact-system">
                    <p className="technical-label">Mapa de sistema</p>
                    <div className="system-map" aria-hidden="true">
                      <span>{project.artifacts[0]}</span>
                      <i />
                      <span>{project.artifacts[1]}</span>
                      <i />
                      <span>{project.artifacts[2]}</span>
                    </div>
                  </DeskItem>

                  <DeskItem className="artifact artifact-note">
                    <span className="stamp">NOTA TK–{project.number}</span>
                    <p>
                      Si el sistema necesita explicar cada movimiento, todavía no está
                      suficientemente claro.
                    </p>
                  </DeskItem>

                  <DeskItem className="artifact artifact-process">
                    <p className="technical-label">Proceso</p>
                    <ol>
                      {project.artifacts.map((artifact, index) => (
                        <li key={artifact}>
                          <span>0{index + 1}</span>
                          {artifact}
                        </li>
                      ))}
                    </ol>
                  </DeskItem>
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

        {/*
          The next folder, still shut, standing at the foot of the desk. It gets
          the whole of folderVars rather than just a colour: the same cut card,
          the same grain, and its own two sheets poking out of it — so it is the
          object you were just reading and not a coloured bar that happens to
          share its palette. The front panel and the spine are pseudo-elements
          on it; there is no shell here because nothing on this one ever opens.
        */}
        <footer className="next-project" style={folderVars(nextProject)}>
          <div className="folder-leaves" aria-hidden="true" />
          <a
            href={`/projects/${nextProject.id}`}
            onClick={(event) => onNavigate(event, nextProject)}
            aria-label={`Siguiente proyecto: ${nextProject.title}`}
          >
            <span className="next-tab">Siguiente expediente</span>
            <span className="next-title">{nextProject.title}</span>
            <span className="next-index">
              {nextProject.number} <span aria-hidden="true">↗</span>
            </span>
          </a>
        </footer>
      </div>
    </div>
  )
}

function App() {
  const [route, setRoute] = useState<Route>(() => routeFromLocation())
  const [exitState, setExitState] = useState<ExitState>(null)
  const [opening, setOpening] = useState<Opening | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [swapping, setSwapping] = useState(false)
  // 'arriving' while the drawer slides in, then 'done' -- never back to 'idle'.
  // Falling back to 'idle' hands the index to the reveal keyframes again, so
  // the whole page fades in a second time on arrival and reads as a reload.
  const [homeEnter, setHomeEnter] = useState<'idle' | 'arriving' | 'done'>('idle')

  useEffect(() => {
    const lenis = new Lenis({
      // A touch of lag, not a swim. Lenis' own default of 0.1 is heavier than
      // this page wants; at 0.12 the sheet keeps about a tenth of a second of
      // travel after the wheel stops, which is enough to feel like weight and
      // not enough to feel like the page is arguing with you.
      lerp: 0.12,
      // Touch stays native. iOS' own momentum is better than anything
      // re-implemented on top of it, and hijacking it is how sites get that
      // slightly-wrong drag that never quite tracks the finger.
      syncTouch: false,
      // The index links to #projects, and that jump should be smoothed too.
      anchors: true,
      stopInertiaOnNavigate: true,
      autoRaf: true,
    })
    smoothScroll = lenis
    return () => {
      smoothScroll = null
      lenis.destroy()
    }
  }, [])
  const folderRef = useRef<HTMLDivElement>(null)
  const navigationTimers = useRef<number[]>([])

  const cancelPendingNavigation = useCallback(() => {
    navigationTimers.current.forEach((timer) => window.clearTimeout(timer))
    navigationTimers.current = []
  }, [])

  const scheduleTimer = (callback: () => void, delay: number) => {
    navigationTimers.current.push(window.setTimeout(callback, delay))
  }

  // The one way out of an arrival: the phase goes, and the page gets its scroll
  // back with it.
  const endOpening = () => {
    setOpening(null)
    unlockScroll()
  }

  useEffect(() => {
    const syncRoute = () => {
      cancelPendingNavigation()
      unlockScroll()
      setExitState(null)
      setOpening(null)
      setLeaving(false)
      setSwapping(false)
      setHomeEnter('idle')
      setRoute(routeFromLocation())
    }

    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      cancelPendingNavigation()
    }
  }, [cancelPendingNavigation])

  useEffect(() => {
    document.title =
      route.kind === 'case'
        ? `${projects.find((project) => project.id === route.slug)?.title ?? 'Proyecto'} — Tomás Katzenelson`
        : 'Tomás Katzenelson'
  }, [route])

  const jumpToCase = (project: Project) => {
    crossFadeRoute()
    scrollToTop()
    // Whatever move was mid-air owned the scrollbar and is not coming back to
    // give it up.
    unlockScroll()
    flushSync(() => {
      setExitState(null)
      setOpening(null)
      setSwapping(false)
      setLeaving(false)
      setRoute({ kind: 'case', slug: project.id })
    })
  }

  /*
   * File to file. Three moves, in order, because that is how many it takes with
   * real paper: the open file shuts over what you were reading, the closed
   * folder is pushed off the desk to the left, and — after a beat of bare desk —
   * the next one comes up from under the fold and opens. The click comes from
   * the foot of the sheet, but the cover is as tall as the paper, so the shut
   * reads from wherever you are standing; the desk is empty by the time the
   * scroll goes back to the top.
   */
  const swapFile = (project: Project) => {
    // A roll that was still turning would otherwise take the incoming file with it.
    setLeaving(false)
    setSwapping(true)
    // The folder leaves on a transform, which grows the scrollable area for as
    // long as it is moving.
    lockScroll()

    scheduleTimer(() => {
      scrollToTop()
      flushSync(() => {
        setSwapping(false)
        setRoute({ kind: 'case', slug: project.id })
        setOpening({ project, source: null, target: null, phase: 'rising' })
      })

      // The rise carries the empty-desk beat in its own animation-delay, so the
      // landing has to wait for both.
      scheduleTimer(() => {
        setOpening((current) => (current ? { ...current, phase: 'landed' } : current))
        scheduleTimer(endOpening, OPEN.landed())
      }, OPEN.beat + OPEN.rise)
    }, OPEN.shut + OPEN.shove)
  }

  /*
   * Going to a file without a click behind it. The keyboard and the swipe both
   * arrive here, and both can only ever fire from a case route, so this is
   * always the file-to-file swap -- never the open-from-the-pile morph, which
   * needs a folder in the pile to measure and fly from.
   */
  const goToProject = (project: Project) => {
    if (route.kind !== 'case' || project.id === route.slug) return
    cancelPendingNavigation()
    window.history.pushState({ project: project.id }, '', `/projects/${project.id}`)
    if (prefersReducedMotion()) {
      jumpToCase(project)
      return
    }
    swapFile(project)
  }

  const stepProject = (step: number) => {
    if (route.kind !== 'case') return
    const index = projects.findIndex((item) => item.id === route.slug)
    if (index < 0) return
    goToProject(projects[(index + step + projects.length) % projects.length])
  }

  const navigateToCase = (event: MouseEvent<HTMLAnchorElement>, project: Project) => {
    if (!isPlainPrimaryClick(event)) return
    event.preventDefault()

    cancelPendingNavigation()
    window.history.pushState({ project: project.id }, '', `/projects/${project.id}`)

    if (prefersReducedMotion()) {
      jumpToCase(project)
      return
    }

    if (route.kind === 'case') {
      swapFile(project)
      return
    }

    const sourceGroup =
      event.currentTarget.closest<HTMLElement>('.folder-group') ??
      document.querySelector<HTMLElement>(`.folder-group[data-project-id="${project.id}"]`)

    if (!sourceGroup) {
      jumpToCase(project)
      return
    }

    setExitState({ selected: project.id })
    // The travelling copy is anchored on the real folder's box. A scroll under
    // it would slide the two apart, and the hand-off at the end is only
    // invisible while they are in the same place.
    lockScroll()

    scheduleTimer(() => {
      const source = rectData(sourceGroup.getBoundingClientRect())
      scrollToTop()

      // Mount the case underneath first: it owns the geometry we morph into.
      flushSync(() => {
        setRoute({ kind: 'case', slug: project.id })
        setExitState(null)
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
        // Everything past the fold is invisible; carrying it only costs paint.
        height: Math.min(rect.height, window.innerHeight * 1.35),
      }

      // Mount the copy on the pile, force the browser to resolve that as the
      // before-change style, then retarget. rAF would be the usual place to do
      // this, but it never fires in a backgrounded tab and the page would be
      // left holding an invisible folder.
      flushSync(() => {
        setOpening((current) => (current ? { ...current, target } : current))
      })
      void document.documentElement.offsetHeight
      flushSync(() => {
        setOpening((current) => (current ? { ...current, phase: 'opening' } : current))
      })

      // The copy has arrived. The real folder takes over in the same commit,
      // shut and identical, and opens on its own hinge over its own text.
      scheduleTimer(() => {
        setOpening((current) => (current ? { ...current, phase: 'landed' } : current))
        scheduleTimer(endOpening, OPEN.landed())
      }, OPEN.travel)
    }, OPEN.windUp)
  }

  const navigateHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainPrimaryClick(event)) return
    event.preventDefault()
    cancelPendingNavigation()
    window.history.pushState({}, '', '/')

    if (route.kind !== 'case' || prefersReducedMotion()) {
      if (prefersReducedMotion()) crossFadeRoute()
      scrollToTop()
      setLeaving(false)
      setSwapping(false)
      setHomeEnter('idle')
      setExitState(null)
      setOpening(null)
      setRoute({ kind: 'home' })
      return
    }

    setOpening(null)
    // Leaving mid-swap has to clear the swap too. Without this the flag sticks
    // on forever: the next file to open mounts with data-swap='out' still set,
    // so its headline is invisible and its folder slides off the desk 560ms
    // after arriving, and nothing but a reload gets it back.
    setSwapping(false)
    // Handed to the CSS before the flag flips: the page is about to be pinned to
    // the viewport for the turn, and the desk has to give back whatever was
    // scrolled away or it would snap to its top on the first frame.
    document.documentElement.style.setProperty('--leave-y', Math.round(window.scrollY) + 'px')
    setLeaving(true)
    // A folder crossing the desk grows the scrollable area for as long as it moves.
    lockScroll()

    scheduleTimer(() => {
      // scrollToTop, not window.scrollTo: Lenis keeps its own idea of where the
      // page is, and a raw scroll leaves that target sitting at the case page's
      // offset. When the lock lifted, Lenis glided the freshly arrived index
      // down to it and back -- and since the pile is the index's footer, what
      // you saw was the folders flashing past before it settled at the top.
      scrollToTop()
      document.documentElement.style.removeProperty('--leave-y')
      flushSync(() => {
        setLeaving(false)
        setRoute({ kind: 'home' })
        setHomeEnter('arriving')
      })
      scheduleTimer(() => {
        setHomeEnter('done')
        unlockScroll()
      }, OPEN.beat + OPEN.arrive)
    }, OPEN.shut + OPEN.shove)
  }

  /*
   * Right and left step through the drawer while a file is open. Guarded on
   * modifiers so browser and OS shortcuts keep working, and on editable targets
   * so this never eats a caret key -- there is no input on the page today, and
   * that is exactly the kind of thing that stops being true later.
   */
  useEffect(() => {
    if (route.kind !== 'case') return

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      const target = event.target as HTMLElement | null
      if (target?.isContentEditable) return
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
      if (step === 0) return
      event.preventDefault()
      stepProject(step)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // Scoped to route, which is the only value in here that changes between
    // renders -- onKey reaches stepProject, and everything else it touches is a
    // ref or a setState, which React keeps stable for the life of the component.
    // With no list at all this tore down and re-registered on every commit, and
    // a navigation makes six of them.
  }, [route])

  /*
   * The same step under a thumb. Touch only: the desk cards are dragged with a
   * mouse too, and a drag that happened to end 80px to the left is not a
   * request to change file. Gestures that start on a card are ignored outright,
   * because the card captures the pointer and its moves still bubble past here.
   */
  useEffect(() => {
    if (route.kind !== 'case') return

    let from: { x: number; y: number; id: number } | null = null
    const forget = () => {
      from = null
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return
      // instanceof, not a null check: a pointer event can be targeted at the
      // document or the window, and those have no closest() to call.
      const target = event.target
      if (target instanceof Element && target.closest('.artifact')) return
      from = { x: event.clientX, y: event.clientY, id: event.pointerId }
    }

    const onUp = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      forget()
      // Deliberately sideways, not a scroll that drifted.
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      // Drag left, the file goes left -- the same direction it leaves in.
      stepProject(dx < 0 ? 1 : -1)
    }

    // Passive because nothing in here calls preventDefault -- the sideways guard
    // above decides after the fact, it never cancels the gesture. A non-passive
    // pointerdown on the window puts it in the blocking region the compositor
    // has to ask the main thread about before it can scroll a touch.
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', forget, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', forget)
    }
    // Scoped to route for the same reason as the keys above, but here it also
    // fixes a dropped gesture: `from` lives in this closure, and with no list the
    // effect was rebuilt on every commit with `from` back to null. Six commits
    // fire in the three seconds after a swap -- which is exactly when the next
    // swipe arrives -- and any one of them landing between the finger going down
    // and coming up threw the swipe away.
  }, [route])

  const activeProject =
    route.kind === 'case' ? projects.find((item) => item.id === route.slug) : null


  return (
    <>
      {activeProject ? (
        <ProjectCase
          key={activeProject.id}
          project={activeProject}
          folderRef={folderRef}
          openPhase={opening?.project.id === activeProject.id ? opening.phase : null}
          leaving={leaving}
          swapping={swapping}
          onNavigate={navigateToCase}
          onIndex={navigateHome}
        />
      ) : (
        <div
          className="home-route"
          data-phase={exitState ? 'exiting' : 'idle'}
          data-enter={homeEnter}
        >
          <main id="top" className="page-shell">
            <header className="intro-block">
              <p className="name reveal" style={{ '--delay': '0ms' } as CSSProperties}>
                <DecryptedText>Tomás Katzenelson</DecryptedText>
              </p>

              <div className="intro-copy">
                <p className="reveal" style={{ '--delay': '120ms' } as CSSProperties}>
                  <DecryptedText>
                    Diseño y construyo software con criterio. Me interesan las interfaces
                    silenciosas, los sistemas que ordenan el caos y esos detalles que hacen
                    que algo se sienta <em>inevitable</em>.
                  </DecryptedText>
                </p>
                <p className="reveal" style={{ '--delay': '240ms' } as CSSProperties}>
                  <DecryptedText>
                    Trabajo entre producto, código y automatización. A veces sale una
                    herramienta útil; otras veces, una muy buena excusa para aprender algo.
                  </DecryptedText>
                </p>
              </div>

              <div
                className="overview-grid reveal"
                style={{ '--delay': '360ms' } as CSSProperties}
                aria-label="Resumen"
              >
                <section>
                  <p className="section-label">
                    <DecryptedText>Haciendo</DecryptedText>
                  </p>
                  <a className="text-link" href="#projects">
                    Interfaces y sistemas
                  </a>
                  <p className="muted">
                    <DecryptedText>Diseño, prototipos y código.</DecryptedText>
                  </p>
                </section>
                <section>
                  <p className="section-label">
                    <DecryptedText>Proyectos</DecryptedText>
                  </p>
                  <a className="text-link" href="#projects">
                    4 carpetas
                  </a>
                  <p className="muted">
                    <DecryptedText>Trabajo elegido, no todo.</DecryptedText>
                  </p>
                </section>
                <section>
                  <p className="section-label">
                    <DecryptedText>Archivo</DecryptedText>
                  </p>
                  <a
                    className="text-link"
                    href="/projects/archivo"
                    onClick={(event) => navigateToCase(event, projects[2])}
                  >
                    Experimentos
                  </a>
                  <p className="muted">
                    <DecryptedText>Movimiento, sistemas y pruebas.</DecryptedText>
                  </p>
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
                const isSelected = exitState?.selected === project.id
                const exitOrder = exitState
                  ? projects
                      .filter((item) => item.id !== exitState.selected)
                      .findIndex((item) => item.id === project.id)
                  : 0
                const style: FolderStyle = {
                  ...folderVars(project),
                  '--folder-index': index,
                  '--exit-delay': `${Math.max(0, exitOrder) * OPEN.exitStagger}ms`,
                  // How this one happens to be lying. Multipliers, not lengths:
                  // the amplitudes are tokens in the CSS, so the whole pile can
                  // be squared up or knocked further out of true from one place.
                  '--jx': `calc(${jitter(index, 1)} * var(--slip))`,
                  '--jy': `calc(${jitter(index, 3)} * var(--sit))`,
                  '--jr': `calc(${jitter(index, 2)} * var(--skew))`,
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
                      <div className="folder-leaves" />
                      <FolderTab project={project} />
                      <div className="folder-cast" />
                      <div className="folder-cover">
                        <div className="folder-cover-face folder-cover-front">
                          <span className="folder-index">
                            Proyecto {project.number} <span aria-hidden="true">↗</span>
                          </span>
                        </div>
                        <div className="folder-cover-edge" />
                      </div>
                    </div>
                    {/* The tab is out of the link now — it has to be inside the
                        3D shell to be occluded by the cover — so the link grows
                        a hit area over it instead. See .folder-link::before. */}
                    <a
                      className="folder-link"
                      href={`/projects/${project.id}`}
                      onClick={(event) => navigateToCase(event, project)}
                      aria-label={`Abrir proyecto ${project.title}`}
                    />
                  </article>
                )
              })}
            </div>
          </footer>
        </div>
      )}

      {/* Gone the instant it lands — from there on the real folder is the folder. */}
      {opening && opening.source && opening.phase !== 'landed' && (
        <TravellingFolder opening={opening} />
      )}
    </>
  )
}

export default App
