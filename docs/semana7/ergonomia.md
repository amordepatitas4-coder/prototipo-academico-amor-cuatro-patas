# Ergonomía aplicada – Semana 7

| Aspecto | Situación inicial | Cambio aplicado | Archivo |
|---|---|---|---|
| Tamaño de los textos | 10 px (`.nav-label`), 11 px (`.eyebrow`), 12–13 px en insignias, pie, ayudas y filtros | Mínimo de 12 px (0,75 rem) para rótulos en mayúsculas e insignias y 13 px (0,8125 rem) para ayudas, pie y filtros. Texto base de 15 px (0,9375 rem) con interlineado 1,55 | `base.css`, `layout.css`, `components.css`, `forms.css` |
| Unidades | Todo en `px`: el ajuste de tamaño de letra del navegador no tenía efecto | Tipografía y paddings de botones en `rem`/`em`; cortes adaptables en `em`; `html { font-size: 100% }` respeta la configuración del navegador | todos los `.css` |
| Escalado del texto | Solo con el zoom del navegador | Panel con 100, 125, 150, 175 y 200 %: cambia el tamaño de la raíz, sin `zoom` ni transformaciones | `a11y.css` |
| Contraste | Bordes de campos 1,57–1,84:1, pie 3,76:1 | Bordes de controles `#8c7a82` (4,0:1 sobre blanco); textos secundarios `#5f5459` (6,7–7,2:1) | `tokens.css` |
| Indicador de foco | Dos reglas distintas y anillo naranja en títulos; 2,93:1 sobre el banner burdeo | Un solo `:focus-visible` de 3 px en `#FD054C`; blanco sobre fondos burdeo (11,6:1); modo reforzado de 4 px con anillo blanco y negro | `layout.css`, `a11y.css` |
| Consistencia visual | Grises verdosos de la semana 5 mezclados con la paleta burdeo; radios de 3 a 16 px | Paleta única en variables; radios de 8, 10 y 16 px | `tokens.css` |
| Dimensiones rígidas | Columnas en `px` (`.kv` de 140–220 px, barras de 130–220 px) | Columnas con `minmax()` en `rem` y `min(100%, …)`; las grillas pasan a una columna cuando no hay espacio | `base.css`, `components.css`, `forms.css`, `layout.css` |
| Reflujo | Carrito con desborde de 36 px a 320 px | `minmax(0, 1fr)` en el carrito; la tabla del carrito se apila cuando su contenedor es angosto; los títulos dividen palabras largas; la barra de filtros se adapta. Sin desborde a 320 px en 7 vistas públicas y 12 administrativas, con texto de 100 a 200 % | `base.css`, `components.css` |
| Áreas interactivas | ≥ 34 px | Se mantienen; el botón del panel mide 52×52 px y las opciones del panel 44 px de alto | `a11y.css` |
| Componentes flotantes | Mensajes emergentes abajo a la derecha | El botón del panel va abajo a la izquierda. `scroll-padding-bottom` y relleno inferior en `main` y en el pie evitan que tapen el elemento enfocado o el final de la página. En celulares, el panel abierto es una hoja inferior con desplazamiento propio | `base.css`, `components.css`, `a11y.css` |
| Uso del color | Estados con texto; sección actual del menú solo con relleno | La sección actual se subraya además del relleno; los errores llevan «Error:» además del color y el borde de 2 px | `layout.css`, `forms.css` |
| Movimiento | `prefers-reduced-motion` solo hacía más lento el indicador de carga | Sin cambios (no hay animaciones nuevas) | — |
| Apariencia general | Identidad burdeo `#780205` y rosado `#FD054C` | Se conserva la identidad; los cambios son de legibilidad | `tokens.css` |
