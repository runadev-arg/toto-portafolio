# Portfolio de Tomás Katzenelson

Portfolio monocromático inspirado en la densidad editorial de Paco Coursey y en la mecánica de carpetas apiladas de Mosby's Files. El contenido, la paleta y la implementación son originales.

## Ejecutar

```bash
npm install
npm run dev
```

## Verificar

```bash
npm run build
```

## Estructura

- Presentación, proyectos, contenido y navegación: `src/App.tsx`.
- Paleta, layout, responsive y animaciones: `src/styles.css`.
- La portada vive en `/` y cada proyecto tiene una página propia en `/projects/:slug`.
- Las carpetas forman literalmente el footer: una pila física absoluta, sin separación, con 60 px visibles por expediente y las pestañas escalonadas en ocho carriles.
- Cada proyecto vive en un escritorio oscuro con la carpeta **abierta** apoyada encima: la tapa queda tumbada a la izquierda y el papel a la derecha.
- El interior de cada proyecto usa IBM Plex Sans para lectura, IBM Plex Mono para metadata y serif para los títulos.

## La regla que no se rompe

**Nada rebota.** Ninguna curva de este proyecto tiene un punto de control mayor que 1.
El peso sale de la forma de la curva, de la sombra y del orden de los tiempos — nunca de
un sobrepaso. Una versión anterior tiraba la carpeta con `cubic-bezier(.2, 1.65, .34, 1)`
y se descartó: se leía como un resorte, no como cartulina.

## Movimiento

Una carpeta es arrojada hacia arriba sobre el escritorio y recién ahí se abre. Primero
hace el amague hacia atrás, después patina hasta frenar, y la tapa empieza a levantarse
cuando el deslizamiento ya terminó. Nunca en el mismo instante: si el viaje y la apertura
arrancan juntos, se leen como un solo movimiento sin forma.

### Abrir un expediente desde el índice

| Etapa | Duración | Curva |
|---|---|---|
| Se vacía la pila | 300 ms, escalonadas 20 ms | `cubic-bezier(.25, 1, .5, 1)` |
| Amague de la elegida (`translateY(+15px)`) | 460 ms | `cubic-bezier(.4, 0, .75, .5)` |
| Tiro (posición) | 700 ms | `cubic-bezier(.25, .46, .45, .94)` |
| Tamaño de la carpeta | 700 ms | `cubic-bezier(.22, 1, .36, 1)` |
| Apertura de la tapa `0 → -180deg` | 1020 ms, tras 110 ms de espera | `cubic-bezier(.5, 0, .82, .86)` |
| Titular, por línea | 620 ms, escalonado 70 ms | `cubic-bezier(.33, 1, .68, 1)` |

El titular no espera a que la tapa termine: arranca cuando la tapa pasa de canto, al 66 %
del giro. Ese `.66` está duplicado en el `animation-delay` de `.case-line` y en
`OPEN.landed()` — **se mueven juntos o el titular aparece mientras la tapa todavía le está
pasando por encima**. Por eso el fin de la secuencia se calcula en vez de sumar el giro
completo: sumarlo dejaba 440 ms de scroll bloqueado después de que ya no se movía nada.

La curva de la tapa se levanta contra la gravedad los primeros 90° y recién ahí cae. Hace
el 29 % de la rotación en la primera mitad del reloj; la versión anterior hacía el 61 % —
la parte difícil rápido y la fácil lenta, que es al revés de cómo funciona el papel.

**La pila tiene que terminar de irse antes de que se borre el escritorio.** La última
carpeta sale en `exitStagger × (carpetas − 1) + --exit`, y la ruta se desmonta en
`--wind-up`. Hoy: 20 × 7 + 300 = 440 ≤ 460. Si se suma un proyecto, ese cálculo cambia.

### Expediente → expediente

Tres movimientos, en orden, porque son los que hacen falta con papel de verdad: la
carpeta abierta se cierra sobre lo que estabas leyendo (`--shut`, 560 ms), la carpeta
cerrada se empuja fuera del escritorio hacia la izquierda (`--shove`, 620 ms), y la
siguiente sube desde abajo del pliegue y se abre (`--rise`, 620 ms).

Se llega igual con la flecha derecha del teclado o con un swipe hacia la izquierda en el
celu — el dedo va para el mismo lado que se va la carpeta. La flecha izquierda y el swipe
hacia la derecha vuelven al anterior.

### Volver al índice

Dos movimientos, no uno, porque dos es lo que se lee como peso: se despeja el escritorio
y cae la tapa, así lo que queda es una carpeta cerrada entera; después esa carpeta se
empuja hacia la derecha, plana, sin nada de giro. Recién cuando se fue, el índice entra
desde la izquierda y se acomoda (`--arrive`, 700 ms). El `--beat` de 120 ms entre los dos
es lo que evita que se lean como un crossfade.

La página del caso se fija al viewport durante la salida: mide unas tres pantallas de
alto, y una caja de ese tamaño moviéndose bajo tuyo se arrastra el área scrolleable con
ella.

**Las dos salidas son transiciones, no `@keyframes`.** El retardo vive sólo en la regla
activa: la carpeta que se va sigue esperando el cierre antes de viajar, pero si la agarrás
a mitad de camino vuelve desde donde está en vez de teletransportarse al centro. Con un
keyframe, sacar el atributo que lo maneja borra la animación y el elemento salta.

**Al volver hay que resetear a Lenis, no sólo al `window`.** Lenis mantiene su propia idea
de dónde está la página; un `scrollTo` crudo deja ese destino en el offset de la página del
caso, y al soltar el lock desliza el índice recién llegado hasta ahí y vuelta. Como la pila
es el footer del índice, lo que se ve son las carpetas pasando de largo. `scrollToTop()`
resetea los dos.

## Notas de implementación

- **La pestaña y la carpeta son la misma pieza de cartulina.** No se mueve nada relativo a
  nada: en hover se levanta el conjunto 6 px, y las dos tiran exactamente la misma sombra,
  hacia arriba. Cualquier sombra hacia abajo pondría una segunda fuente de luz sobre un
  solo objeto, y ahí la carpeta empieza a parecer de otro color que su propia pestaña.
- **La pestaña solapa su propio cuerpo 6 px**, así ningún redondeo a ningún zoom puede
  abrir una costura entre las dos.
- **La carpeta queda abierta, no se cierra sola.** La tapa gira sobre su lomo izquierdo y
  se queda ahí: el papel a la derecha, el interior de la tapa tumbado a la izquierda
  (`--flap`). Por eso el subtítulo del caso vive en el papel y no en el escritorio.
- **La entrega es invisible** porque la copia que viaja termina en la misma pose exacta
  que la carpeta real: misma geometría, mismo `rotateY(-180deg)`. Cualquier diferencia
  visible entre las dos es una costura en ese instante.
- **El texto ya está impreso.** No se anima al abrir: la tapa destapa texto que siempre
  estuvo en la hoja.
- **Anatomía compartida.** Pestaña, panel trasero, papel, sombra proyectada y tapa. La
  misma en la pila, en la copia que viaja y en la página de proyecto, así una carpeta se
  mueve entre rutas sin reconstruirse.
- **La copia que viaja** queda anclada en el destino y se empuja hacia la pila con un
  `translate`, así el recorrido corre en el compositor y sólo interpola el tamaño.
- **Sin `requestAnimationFrame` en el camino crítico.** El arranque usa un flush de layout;
  con rAF, una pestaña en segundo plano dejaba la página con la carpeta y el título
  invisibles para siempre.
- **Sin barra de scroll, nunca.** La del documento se propaga desde `<body>`, así que la
  regla es universal. El scroll lo suaviza Lenis (`lerp: 0.12`); el touch queda nativo.
- **Texto encriptado en el índice.** Al pasar el mouse, sólo churnea el carácter que estás
  pisando. Cada carácter se congela en su propio ancho mientras cambia, y cada palabra va
  en un span que no puede romper: un carácter con ancho fijo es una caja inline atómica, y
  el navegador puede cortar la línea a los costados de una de esas.
- **`prefers-reduced-motion` es más suave, no ausente.** No hay un `transition-duration:
  1ms !important` general: lo que colapsa son los tokens de movimiento, que es la parte
  vestibular. Color, sombra y opacidad conservan un reloj real — una carpeta que deja de
  responder cuando la apuntás no es movimiento reducido, es una página rota. Y el cambio de
  ruta hace un cross-fade de 160 ms sobre una copia de la página que se va, en vez de
  cortar el viewport en un frame: un corte seco es la versión **más** brusca de un cambio,
  no la más suave.

Las duraciones viven en `OPEN` (`src/App.tsx`) y en `:root` (`src/styles.css`); **hay que
cambiar las dos juntas** o los timers de JS se desincronizan del CSS y las fases cortan
animaciones a medio reproducir. El ancho de la solapa es `--flap`.

## Deploy

En producción: **https://totokatz.runadev.com**

Se buildea y se sirve solo. `git push origin main` dispara el auto-deploy de la app
`portfolio-web` en Dokploy (proyecto `Toto`, entorno `production`), que construye el
`Dockerfile` de la raíz: `node:22-alpine` corre `npm ci && npm run build`, y
`nginx:1.27-alpine` sirve `dist/` con la config de `nginx.conf` — fallback SPA, gzip,
`/assets/*` inmutable y el `index.html` siempre `no-cache`.

El certificado lo emite Let's Encrypt vía Traefik; el nombre es de un solo nivel bajo
`runadev.com` porque el cert universal de Cloudflare sólo cubre `*.runadev.com`.
