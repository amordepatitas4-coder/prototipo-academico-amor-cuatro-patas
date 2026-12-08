# Matriz WCAG 2.2 (A y AA) – estado después de la semana 7

Estados: **Cumple (obs.)** = en lo revisado no se observó un incumplimiento; **Parcial**; **Pendiente** = requiere una verificación que no se hizo; **No aplica**. «Cumple (obs.)» no es una certificación: describe lo observado con la evidencia indicada.

Evidencia: **[A]** prueba automatizada (`npm test`) · **[N]** navegador (Chromium del panel de Claude) con el servidor local, que aplica la misma CSP del sitio · **[S]** vistas administrativas cargadas desde sus módulos sin sesión (listas vacías por RLS, sin escrituras) · **[C]** revisión de código · **[M]** pendiente manual (sesión real, lector de pantalla, otros navegadores o usuarios).

| Criterio | Antes | Después | Cambio | Evidencia |
|---|---|---|---|---|
| 1.1.1 Contenido no textual (A) | Cumple (obs.) | Cumple (obs.) | El icono del panel es SVG decorativo con texto accesible «Accesibilidad» | [C][N] |
| 1.3.1 Información y relaciones (A) | Cumple (obs.), tablas sin `caption` | Cumple (obs.) | `caption` en todas las tablas; panel con `fieldset`/`legend` | [C][N][S] |
| 1.3.5 Propósito de los campos (AA) | Parcial | Cumple (obs.) | `autocomplete="email"` en el correo del carrito | [N] |
| 1.4.1 Uso del color (A) | Cumple (obs.) | Cumple (obs.) | Sección actual del menú subrayada; «Error:» antes de cada mensaje de campo | [C][N] |
| 1.4.3 Contraste mínimo (AA) | No cumple (obs.): pie 3,76:1 | Cumple (obs.) | Textos secundarios con 6,7:1 o más. Cálculo automático en el navegador: 0 textos bajo el mínimo en 8 vistas públicas y 12 administrativas, en modo normal y de alto contraste (el texto sobre el degradado de la portada se calculó aparte: blanco sobre `#780205` 11,6:1) | [N][S][C] |
| 1.4.4 Cambio de tamaño del texto (AA) | Parcial (tamaños en `px`) | Cumple (obs.) | Tipografía en `rem`; panel hasta 200 %; respeta el tamaño de letra del navegador | [N][S] |
| 1.4.10 Reflujo (AA) | No cumple (obs.): carrito | Cumple (obs.) | Sin desborde horizontal a 320 px en 7 vistas públicas y 12 administrativas, con texto al 100, 150 y 200 % y con todas las opciones activas. La tabla del carrito se apila; las demás tablas se desplazan dentro de su contenedor (excepción de WCAG para tablas de datos) | [N][S] |
| 1.4.11 Contraste no textual (AA) | No cumple (obs.): bordes 1,57–1,84:1; foco en la portada 2,93:1 | Cumple (obs.) | Bordes de controles ≥ 3:1 (verificado en todas las vistas administrativas); foco blanco sobre fondos burdeo (11,6:1) | [N][S][C] |
| 1.4.12 Espaciado del texto (AA) | Cumple (obs.) | Cumple (obs.) | Opción del panel con los valores de la norma; sin cortes ni desbordes medidos | [N][S] |
| 1.4.13 Contenido al pasar el puntero o el foco (AA) | No aplica | No aplica | No hay contenido emergente por puntero o foco | [C] |
| 2.1.1 Teclado (A) | Cumple (obs.) | Cumple (obs.) | Panel operable con Tab, Enter, Espacio y Escape | [N] |
| 2.1.2 Sin trampas para el foco (A) | Cumple (obs.) | Cumple (obs.) | Panel no modal; el diálogo se cierra con Escape | [N] |
| 2.2.1 Tiempo ajustable (A) | Parcial | Cumple (obs.) | Mensajes con «Cerrar»; los de éxito se pausan con el puntero o el foco; errores, advertencias e información única quedan hasta cerrarlos | [N][C] |
| 2.4.1 Evitar bloques (A) | Cumple (obs.) | Cumple (obs.) | Sin cambios | [N] |
| 2.4.2 Título de la página (A) | Parcial | Cumple (obs.) | Título por vista, por ejemplo «Tu carrito \| Amor de Cuatro Patas» | [N] |
| 2.4.3 Orden del foco (A) | Parcial | Cumple (obs.) en lo probado; pendiente con sesión | El foco vuelve al control que abrió el diálogo y, si estaba bloqueado, al botón de envío; al quitar un aporte pasa al siguiente «Quitar» | [N][C] · flujo real de adopción [M] |
| 2.4.4 Propósito de los enlaces (A) | Parcial | Cumple (obs.) | «Ver ficha de Luna», «Editar gasto …», «Revisar …» (texto para lectores) | [C][S] |
| 2.4.6 Encabezados y etiquetas (AA) | Cumple (obs.) | Cumple (obs.) | Panel con título `h2` | [N] |
| 2.4.7 Foco visible (AA) | Cumple (obs.) | Cumple (obs.) | Indicador único en todos los elementos recorridos con Tab (contorno sólido) | [N] |
| 2.4.11 Foco no oculto (AA) | Pendiente | Cumple (obs.) en lo probado | Botón del panel a la izquierda y mensajes a la derecha; `scroll-padding-bottom` de 6 rem; botón del panel de 52 px fijos | [N][C] |
| 2.5.3 Etiqueta en el nombre (A) | Parcial | Cumple (obs.) | Carrito: nombre «Carrito 2 aportes», que empieza con el texto visible | [N] |
| 2.5.8 Tamaño del objetivo (AA) | Cumple (obs.) | Cumple (obs.) | Botón del panel 52×52 px; opciones 44 px de alto | [N] |
| 3.1.1 Idioma de la página (A) | Cumple (obs.) | Cumple (obs.) | Sin cambios | [N] |
| 3.2.1 Al recibir el foco (A) | Cumple (obs.) | Cumple (obs.) | Sin cambios | [N] |
| 3.2.2 Al recibir entradas (A) | No cumple (obs.) | Cumple (obs.) | Botón «Ver reporte»: cambiar la opción ya no navega. Los filtros de listados actualizan la lista y la dirección sin cambiar de vista ni mover el foco | [C][S] |
| 3.2.3 / 3.2.4 Navegación e identificación coherentes (AA) | Cumple (obs.) | Cumple (obs.) | El panel está en el mismo lugar en todas las vistas | [N] |
| 3.3.1 Identificación de errores (A) | Cumple (obs.) | Cumple (obs.) | Foco al primer error, `aria-invalid` y mensaje asociado | [N] login |
| 3.3.2 Etiquetas o instrucciones (A) | Cumple (obs.) | Cumple (obs.) | 0 campos sin etiqueta en 12 vistas administrativas | [S] |
| 3.3.3 Sugerencias ante errores (AA) | Cumple (obs.) | Cumple (obs.) | Sin cambios | [C] |
| 3.3.4 Prevención de errores (AA) | Cumple (obs.) | Cumple (obs.) | Además, aviso de cambios sin guardar | [N][S][A] |
| 3.3.8 Autenticación accesible (AA) | Cumple (obs.) | Cumple (obs.) | Botón «Mostrar/Ocultar contraseña» sin doble semántica | [N] |
| 4.1.2 Nombre, función y valor (A) | Parcial | Cumple (obs.) en lo inspeccionado | Diálogo con `aria-labelledby` y `aria-describedby`; panel con `aria-expanded`/`aria-controls`; sin `aria-pressed` contradictorio | [N] · lector de pantalla [M] |
| 4.1.3 Mensajes de estado (AA) | Cumple (obs.) | Cumple (obs.) en lo inspeccionado | Regiones `#srStatus` y `#srAlert` presentes desde la carga; anuncio al quitar aportes y en el panel; sin `aria-live` redundante junto a `role="status"` | [N] · lector de pantalla [M] |
| Tecnologías de asistencia (lector de pantalla) | No verificado | **Pendiente** | NVDA o Narrador | [M] |
