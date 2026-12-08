# Hallazgos corregidos y pendientes – Semana 7

Estado de cada hallazgo de la auditoría inicial ([auditoria-inicial.md](auditoria-inicial.md)) y de la mejora asociada.

| Hallazgo | Mejora | Estado | Cómo se resolvió | Commit | Verificación |
|---|---|---|---|---|---|
| H-01 Carrito desborda a 320 px | M-01 | Corregido | `minmax(0, 1fr)` en `.checkout-grid`; además, la tabla del carrito se apila cuando no cabe | `551d50b`, `bc68e76` | [N] 320 px con 2 aportes y texto de 100 a 200 % |
| H-02 Bordes de controles < 3:1 | M-02 | Corregido | `--borde-control: #8c7a82` (4,0:1) | `551d50b` | [N][S] cálculo en todas las vistas |
| H-03 Pie con 3,76:1 | M-04 | Corregido | `--texto-suave: #5f5459` | `551d50b` | [N] |
| H-04 Foco perdido al cancelar la confirmación | M-03 | Corregido; pendiente con sesión | `confirmDialog` recuerda el control que la abrió; `bindForm` devuelve el foco al botón de envío si se perdió | `002e750` | [N] diálogo de prueba · [M] adopción real |
| H-05 Foco perdido al quitar un aporte | M-12 | Corregido | Foco al siguiente «Quitar» (o al título si queda vacío) y anuncio con el total | `002e750` | [N] |
| H-06 Reportes navegan al cambiar | M-05 | Corregido; pendiente con sesión | Botón «Ver reporte» | `7bd3b7b` | [S][C] · [M] con datos |
| H-07 Título de pestaña fijo | M-06 | Corregido | Campo `title` en la tabla de rutas | `7bd3b7b` | [N] 8 rutas |
| H-08 Mensajes con tiempo fijo | M-07 | Corregido | Botón «Cerrar»; éxito 6 s con pausa; errores, advertencias y datos únicos persisten | `002e750` | [N] |
| H-09 Diálogo sin nombre | M-08 | Corregido | `aria-labelledby` y `aria-describedby` | `002e750` | [N] |
| H-10 Botón de contraseña con doble semántica | M-16 | Corregido | Nombre «Mostrar/Ocultar contraseña», sin `aria-pressed`; el foco queda en el botón | `002e750` | [N] |
| H-11 Enlaces sin contexto | M-14 | Corregido | Texto `.sr-only` con el registro | `002e750` | [C][S] · [M] lista de enlaces del lector |
| H-12 Nombre del carrito | M-17 | Corregido | «Carrito N aportes» | `002e750` | [N] |
| H-13 Tipografía en `px`, textos de 10–13 px | M-10 | Corregido | `rem`/`em`; mínimos de 12 y 13 px | `551d50b` | [N] |
| H-14 Colores sin variables | M-09 | Corregido | `tokens.css` como fuente única | `551d50b` | [C] verificación de variables usadas y definidas |
| H-15 Foco sobre el banner con 2,93:1 | M-15 | Corregido | Foco blanco sobre fondos burdeo | `551d50b` | [C] |
| H-16 Anillo naranja en títulos | M-15 | Corregido | `:focus { outline: none }` y un único `:focus-visible` | `551d50b` | [N] |
| H-17 Términos técnicos | M-13 | Corregido | Textos revisados (ver [matriz-nielsen.md](matriz-nielsen.md)) | `7bd3b7b` | [N] |
| H-18 «Cancelar» sin aviso | M-19 | Corregido; pendiente con sesión | `core/unsaved.js`: aviso solo si hubo cambios y no después de guardar | `7bd3b7b` | [A][N][S] · [M] guardado real |
| H-19 `autocomplete="off"` | M-18 | Corregido | `autocomplete="email"` | `002e750` | [N] |
| H-20 Sin personalización | M-11 | Corregido | Panel de accesibilidad | `f959e48` | [A][N][S] |
| H-21 Pie «Semana 6» | M-04 | Corregido | «Semana 7» | `7bd3b7b` | [N] |
| — Tablas sin `caption` | M-20 | Corregido | `caption` (oculta a la vista) en todas las tablas | `002e750` | [C][N] |

## Hallazgos nuevos detectados durante las pruebas

| Hallazgo | Corrección | Commit |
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
