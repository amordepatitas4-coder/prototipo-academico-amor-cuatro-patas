# Problemas corregidos y pendientes – Semana 7

Problemas detectados en la versión de la semana 6 (`v0.6.0`) y cómo se resolvieron. Las marcas de verificación se explican en [casos-de-prueba.md](casos-de-prueba.md).

| Problema | Cómo se resolvió | Commit | Verificación |
|---|---|---|---|
| Carrito con desborde horizontal a 320 px | `minmax(0, 1fr)` en `.checkout-grid`; además, la tabla del carrito se apila cuando no cabe | `551d50b`, `bc68e76` | [N] 320 px con 2 aportes y texto de 100 a 200 % |
| Bordes de campos y botones secundarios con contraste menor a 3:1 | `--borde-control: #8c7a82` (4,0:1) | `551d50b` | [N][S] cálculo en todas las vistas |
| Texto del pie con contraste 3,76:1 | `--texto-suave: #5f5459` | `551d50b` | [N] |
| Foco perdido al cancelar la confirmación de adopción | `confirmDialog` recuerda el control que la abrió; `bindForm` devuelve el foco al botón de envío si se perdió | `002e750` | [N] diálogo de prueba · [M] adopción real |
| Foco perdido al quitar un aporte del carrito | Foco al siguiente «Quitar» (o al título si queda vacío) y anuncio con el total | `002e750` | [N] |
| El selector de reportes cambiaba de vista al elegir una opción | Botón «Ver reporte» | `7bd3b7b` | [S][C] · [M] con datos |
| Título de pestaña igual en todas las vistas | Campo `title` en la tabla de rutas | `7bd3b7b` | [N] 8 rutas |
| Mensajes emergentes con tiempo fijo, sin cerrar ni pausar | Botón «Cerrar»; éxito 6 s con pausa; errores, advertencias y datos únicos persisten | `002e750` | [N] |
| Ventana de confirmación sin nombre accesible | `aria-labelledby` y `aria-describedby` | `002e750` | [N] |
| Botón Mostrar/Ocultar con doble semántica | Nombre «Mostrar/Ocultar contraseña», sin `aria-pressed`; el foco queda en el botón | `002e750` | [N] |
| Enlaces «Ver», «Editar» y «Revisar» sin indicar el registro | Texto `.sr-only` con el registro | `002e750` | [C][S] · [M] lista de enlaces del lector |
| Nombre accesible del carrito distinto del texto visible | «Carrito N aportes» | `002e750` | [N] |
| Tipografía en `px` y textos de 10 a 13 px | `rem`/`em`; mínimos de 12 y 13 px | `551d50b` | [N] |
| Colores escritos directamente, sin variables de diseño | `tokens.css` como fuente única | `551d50b` | [C] verificación de variables usadas y definidas |
| Foco sobre el banner burdeo de la portada con 2,93:1 | Foco blanco sobre fondos burdeo | `551d50b` | [C] |
| Anillo de foco naranja del navegador en los títulos | `:focus { outline: none }` y un único `:focus-visible` | `551d50b` | [N] |
| Términos técnicos a la vista («Webpay TEST», «salidas con regreso»…) | Textos revisados (ver [matriz-nielsen.md](matriz-nielsen.md)) | `7bd3b7b` | [N] |
| «Cancelar» descartaba datos sin avisar | `core/unsaved.js`: aviso solo si hubo cambios y no después de guardar | `7bd3b7b` | [A][N][S] · [M] guardado real |
| Correo del carrito con `autocomplete="off"` | `autocomplete="email"` | `002e750` | [N] |
| Sin opciones propias de tamaño, contraste ni espaciado | Panel de accesibilidad | `f959e48` | [A][N][S] |
| El pie de página decía «Semana 6» | «Semana 7» | `7bd3b7b` | [N] |
| Tablas sin `caption` | `caption` (oculta a la vista) en todas las tablas | `002e750` | [C][N] |

## Problemas detectados durante las pruebas

| Problema | Corrección | Commit |
|---|---|---|
| El texto `.sr-only` dentro de tablas con desplazamiento ensanchaba la página (se posicionaba respecto de la raíz) | `.table-wrap { position: relative }` | `f959e48` |
| Con texto al 200 % y espaciado amplio, palabras largas de los títulos ensanchaban la vista a 320 px | `overflow-wrap: anywhere` y `hyphens: auto` en títulos | `bc68e76` |
| La barra de filtros y las insignias ensanchaban algunas vistas al 200 % en 320 px | Campos de filtro al 100 % de su columna; insignias que pueden dividirse | `706cce2` |
| El botón del panel crecía con el texto (104 px al 200 %) y tapaba contenido | Tamaño fijo de 52 px | `f959e48` |

## Pendientes

| Tema | Motivo |
|---|---|
| Verificación con lector de pantalla (NVDA o Narrador) | No se realizó en esta etapa |
| Flujos con sesión real: adopción con confirmación, guardar y volver sin aviso, reportes con datos, persistencia en el área administrativa | No se usaron credenciales en esta etapa |
| Lighthouse o axe | No están disponibles sin agregar dependencias ni extensiones; se pueden ejecutar desde las herramientas de desarrollo del navegador |
| Otros navegadores y dispositivos reales | Solo se probó Chromium |
| Validación con usuarios (P-18) | Requiere personas participantes |
| Atajos de teclado y módulos de ayuda | Fuera del alcance de la semana 7 |
