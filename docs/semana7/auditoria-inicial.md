# Auditoría inicial (resumen) – Semana 7

| Dato | Valor |
|---|---|
| Versión auditada | `develop`, commit `bfe3378` (mismo contenido que `main` y la etiqueta `v0.6.0`) |
| Fecha | 08-12-2026 |
| Referencias | Diez reglas de Nielsen (terminología del curso), Ley N.º 20.422, WCAG 2.2 nivel A y AA |
| Alcance | Análisis sin cambios en el código, la base de datos, la configuración, las ramas, las etiquetas ni el despliegue |

> El informe completo de la auditoría (`auditoria-semana7.md`) se conserva en la carpeta de trabajo local y, por decisión del equipo, **no se versiona en Git**. Este documento resume su contenido para la evaluación: hallazgos, prioridades y método.

## Método

| Marca | Tipo de evidencia |
|---|---|
| [C] | Revisión del código fuente |
| [N] | Prueba en el navegador sobre el sitio publicado |
| [S] | Vistas administrativas cargadas desde sus módulos sin sesión: Supabase entrega listas vacías por RLS y no se escribe ningún dato |
| [M] | Requiere validación manual: lector de pantalla, sesión real, otros navegadores o usuarios |

## Estado de partida

El prototipo de la semana 6 ya tenía una base razonable:
- HTML semántico con `header`, `nav`, `main`, `footer` y `lang="es"`.
- Enlace «Saltar al contenido» y foco en el título al cambiar de vista.
- Etiquetas en todos los campos y errores junto al campo con `aria-invalid` y `aria-describedby`.
- `<dialog>` nativo para la confirmación de adopciones.
- Diseño adaptable en casi todas las vistas.

## Hallazgos (H-01 a H-21)

| ID | Hallazgo | WCAG / regla | Severidad |
|---|---|---|---|
| H-01 | Desborde horizontal del carrito con aportes a 320 px (36 px) | 1.4.10 | Alta |
| H-02 | Bordes de campos y botones secundarios entre 1,57:1 y 1,84:1 | 1.4.11 | Alta |
| H-03 | Texto del pie con 3,76:1 | 1.4.3 | Media |
| H-04 | Foco perdido al cancelar la confirmación de adopción | 2.4.3, Salidas evidentes | Alta |
| H-05 | Foco perdido al quitar un aporte del carrito | 2.4.3 | Media |
| H-06 | El selector de reportes navega al cambiar la opción | 3.2.2, Prevención de errores | Media |
| H-07 | Título de pestaña igual en todas las vistas | 2.4.2, Feedback | Media |
| H-08 | Mensajes emergentes con tiempo fijo, sin cerrar ni pausar | 2.2.1, Feedback | Media |
| H-09 | Ventana de confirmación sin nombre accesible | 4.1.2 | Media |
| H-10 | Botón Mostrar/Ocultar con texto variable y además `aria-pressed` | 4.1.2 | Baja |
| H-11 | Enlaces «Ver», «Editar» y «Revisar» sin indicar el registro | 2.4.4, Minimizar memoria | Baja |
| H-12 | Nombre accesible del carrito distinto del texto visible | 2.5.3 | Baja |
| H-13 | Tipografía en `px` y textos de 10 a 13 px | 1.4.4, ergonomía | Media |
| H-14 | Colores escritos directamente, sin variables de diseño | Consistencia | Media |
| H-15 | Foco sobre el banner burdeo de la portada con 2,93:1 | 1.4.11 | Baja |
| H-16 | Anillo de foco naranja del navegador en los títulos | Consistencia | Baja |
| H-17 | Términos técnicos a la vista («Webpay TEST», «salidas con regreso»…) | Lenguaje del usuario | Media |
| H-18 | «Cancelar» descarta datos sin avisar | Prevención de errores | Baja |
| H-19 | Correo del carrito con `autocomplete="off"` | 1.3.5 | Baja |
| H-20 | Sin opciones propias de tamaño, contraste ni espaciado | Ergonomía, inclusión | Media |
| H-21 | El pie de página dice «Semana 6» | Consistencia | Baja |

## Mejoras propuestas (M-01 a M-20)

| Prioridad | Mejoras |
|---|---|
| Alta (accesibilidad base) | M-01 reflujo del carrito · M-02 bordes de controles · M-03 foco al cerrar la confirmación · M-04 contraste del pie · M-05 botón «Ver reporte» · M-06 título por vista · M-07 mensajes que se pueden cerrar · M-08 nombre del diálogo |
| Media (panel y factores humanos) | M-09 variables de diseño · M-10 tipografía en `rem` · M-11 panel de accesibilidad · M-12 foco al quitar aportes · M-13 lenguaje sin tecnicismos · M-14 enlaces con contexto · M-15 indicador de foco unificado |
| Baja | M-16 botón de contraseña · M-17 nombre del carrito · M-18 `autocomplete="email"` · M-19 aviso de cambios sin guardar · M-20 leyendas de tablas |

Fuera del alcance de esta semana: atajos de teclado propios y módulos de ayuda o tutoriales (las reglas «Atajos» y «Ayudas» solo se evaluaron).

El estado final de cada hallazgo está en [hallazgos.md](hallazgos.md).

## Limitaciones de la auditoría

- Las vistas administrativas se revisaron sin datos, porque sin sesión RLS no entrega filas.
- No se usó lector de pantalla ni otros navegadores.
- La Ley 20.422 se usó como fundamento de la inclusión; la auditoría no es una evaluación legal de cumplimiento.
