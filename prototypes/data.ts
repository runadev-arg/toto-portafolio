/* GENERATED — verbatim copy of the Project type and projects array from
 * src/App.tsx (lines 18-238), so the prototype runs on real product copy.
 * Nothing in src/ imports this file.
 */

export type Project = {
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

export const projects: Project[] = [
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
    color: '#efebe4',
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
    color: '#ddd8cf',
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
    color: '#cbc7bf',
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
    color: '#bab6ad',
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
    color: '#a9a69f',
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
    color: '#999790',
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
    color: '#8a8884',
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
    color: '#7b7a77',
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
