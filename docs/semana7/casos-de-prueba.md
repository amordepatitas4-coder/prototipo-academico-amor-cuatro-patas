# Casos de prueba y resultados – Semana 7

Fecha de ejecución: 08-12-2026 · Rama `develop` (commits locales, sin publicar).

## Tipos de prueba

| Marca | Tipo | Detalle |
|---|---|---|
| [A] | Automatizada | `npm test` (`node:test`) |
| [N] | Navegador | Chromium del panel de navegador de Claude, con el servidor local (`npm run dev`), que aplica la misma CSP del sitio publicado. Teclado real (Tab, Enter, Espacio, Escape) y mediciones con scripts de inspección |
| [S] | Navegador, área administrativa sin sesión | Vistas administrativas cargadas desde sus módulos: Supabase entrega listas vacías por RLS y no se escribe ningún dato |
| [C] | Inspección de código | — |
| [M] | Pendiente manual | Requiere sesión real, lector de pantalla, otros navegadores o personas usuarias |

**No se usaron datos reales ni credenciales.** Los resultados marcados como pendientes no se ejecutaron y no se informan como aprobados.

## Resultados

| ID | Caso | Tipo | Resultado |
|---|---|---|---|
| P-01 | Recorrido con teclado | [N] | **Aprobado en lo probado.** En el inicio de sesión, Tab recorre en orden: «Saltar al contenido», «Accesibilidad», carrito, acceso, menú, correo, contraseña, «Mostrar contraseña», «Volver al portal», «Ingresar», todos con el contorno de foco. Enter en «Ingresar» con el formulario vacío lleva el foco al correo con `aria-invalid` y el mensaje asociado. Espacio en «Mostrar contraseña» cambia el nombre a «Ocultar contraseña» y el foco se queda en el botón. **Pendiente [M]:** formulario de animal y adopción con sesión |
| P-02 | Foco al cerrar la confirmación | [N] · [M] | **Aprobado con un diálogo de prueba:** al abrir, el foco va a «Cancelar»; al cancelar vuelve al control que lo abrió. Con la ventana abierta, el botón del panel no recibe el foco (resto de la página inerte). **Pendiente [M]:** adopción real con sesión |
| P-03 | Reflujo a 320 px | [N][S] | **Aprobado.** Sin desborde horizontal de la página en 7 vistas públicas (carrito con 2 aportes) y 12 administrativas (sin datos), con texto al 100, 150 y 200 % y con todas las opciones activas. La tabla del carrito se apila; las tablas administrativas se desplazan dentro de su contenedor. **Pendiente [M]:** tablas administrativas con muchos datos |
| P-04 | Zoom de 200 % y 400 % | [N] | **Aprobado por equivalencia:** 320 px de ancho equivale a un zoom de 400 % sobre 1280 px, y se probó además con el texto del panel al 200 % (más exigente). No se usó el zoom del navegador directamente |
| P-05 | Espaciado del texto | [N][S] | **Aprobado:** con la opción «Mayor espaciado» (valores de WCAG 1.4.12) no hubo desbordes en las 19 vistas, incluso al 200 % y a 320 px |
| P-06 | Contraste de textos y controles | [N][S] | **Aprobado en lo medido:** 0 textos bajo 4,5:1 (3:1 en texto grande) en 8 vistas públicas y 12 administrativas, en modo normal y de alto contraste; bordes de campos y botones secundarios ≥ 3:1. Valores de referencia: borde de controles 4,0:1; texto secundario 6,7:1; foco blanco sobre burdeo 11,6:1. El texto sobre el degradado de la portada se excluye del cálculo automático (se calculó con el color base) |
| P-07 | Lighthouse o axe | — | **Pendiente [M]:** no disponibles sin agregar dependencias ni extensiones. Se pueden ejecutar desde las herramientas de desarrollo de Chrome (Lighthouse) por la persona evaluadora |
| P-08 | Lector de pantalla | — | **Pendiente [M]** (NVDA o Narrador) |
| P-09 | Títulos y anuncios de estado | [N] | **Aprobado en lo inspeccionado:** título por vista en 8 rutas («Tu carrito \| Amor de Cuatro Patas», «Página no encontrada \| …»). La región `#srStatus` recibe «Apoyo atención sanitaria quitado del carrito. Quedan 2 aportes. Total $20.000.» y `#srAlert` los errores. **Pendiente [M]:** comprobar lo anunciado con un lector |
| P-10 | Panel: tamaño del texto | [N] | **Aprobado:** 100 → 125 → … → 200 %; tamaño raíz de 32 px al 200 %; «Aumentar» queda con `aria-disabled="true"` en el máximo; valor visible «200 %» |
| P-11 | Panel: alto contraste | [N][S] | **Aprobado:** ver P-06 en modo alto contraste; insignias con borde; mensajes negros con borde blanco |
| P-12 | Panel: espaciado, enlaces y foco reforzado | [N] | **Aprobado:** los cinco atributos se aplican combinados (`data-texto="200" data-contraste="alto" data-espaciado="amplio" data-enlaces="resaltar" data-foco="reforzado"`) y se quitan por separado |
| P-13 | Panel: persistencia | [A][N] | **Aprobado al recargar** (las preferencias se mantienen y se aplican antes de dibujar) y en pruebas automáticas. **Pendiente [M]:** paso del área pública a la administrativa con sesión (el mecanismo es el mismo `index.html`) |
| P-14 | Panel: restablecer | [N][A] | **Aprobado:** quita todos los atributos, borra la clave `a4p-accesibilidad`, muestra «Se restablecieron las preferencias predeterminadas.» |
| P-15 | Panel con teclado | [N] | **Aprobado:** Enter abre (`aria-expanded="true"`, foco en el título del panel), Tab recorre los controles, Enter aumenta el texto, Espacio activa «Alto contraste», Escape cierra (`aria-expanded="false"`) y devuelve el foco al botón. **Pendiente [M]:** anuncios con lector |
| P-16 | Panel sin interferencias | [N][S] | **Aprobado:** con datos escritos en el carrito y en el inicio de sesión, cambiar preferencias no borra lo escrito (la vista no se vuelve a dibujar). En el formulario de animal, el aviso de cambios sin guardar aparece al salir con datos modificados, no aparece si se vuelve al valor original, y al cancelar el aviso se conserva el formulario con su contenido |
| P-17 | Regresión | [A] | **Aprobado:** 23 de 23 pruebas (13 de la semana 6 y 10 nuevas en `tests/preferencias.test.mjs`). Sintaxis de todos los módulos verificada con `node --check`. Sin errores en la consola del navegador en las vistas recorridas |
| P-18 | Validación con usuarios | — | **Pendiente [M]** |

## Casos adicionales

| Caso | Tipo | Resultado |
|---|---|---|
| Datos corruptos en `localStorage` (`{dañado`) | [N][A] | Aprobado: se usan los valores predeterminados, sin errores en la consola |
| Almacenamiento no disponible o que lanza errores | [A] | Aprobado: `load` devuelve los predeterminados y `save` devuelve `false` sin lanzar errores |
| Solo se guardan preferencias visuales | [A] | Aprobado: claves desconocidas (por ejemplo `correo`) se descartan |
| CSP | [N] | Aprobado: el servidor local entrega la CSP del sitio; 0 scripts y 0 estilos en línea; sin infracciones en la consola |
| Mensajes emergentes | [N] | Aprobado: error con `role` de alerta anunciado en `#srAlert`; ambos mensajes se cierran con «Cerrar» |
| Filtros en la dirección | [S] | Aprobado: `#/admin/animales?q=Luna` restaura la búsqueda y la vuelve a escribir en la dirección |
| Etiquetas de formularios | [S] | Aprobado: 0 campos sin etiqueta en 12 vistas administrativas (47 campos; el formulario de adopción no muestra campos sin animales disponibles) |

## Pruebas automatizadas nuevas (`tests/preferencias.test.mjs`)

1. Definición única de valores predeterminados y permitidos.
2. `normalize` descarta valores fuera de rango, tipos incorrectos y claves desconocidas.
3. Datos corruptos vuelven a los valores predeterminados.
4. Guardar y recuperar.
5. Solo se guardan preferencias visuales conocidas.
6. Restablecer elimina la clave.
7. Almacenamiento no disponible o con errores.
8. Atributos combinables y reversibles.
9. Niveles de texto sin salir del rango.
10. Detección de cambios en formularios (incluidos archivos).
