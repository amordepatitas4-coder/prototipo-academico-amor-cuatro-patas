# Panel de accesibilidad – Semana 7

## Uso

1. Presionar el botón azul con el símbolo de acceso universal, abajo a la izquierda (nombre accesible «Accesibilidad»). También se alcanza con Tab: es el segundo elemento de la página, después de «Saltar al contenido».
2. Elegir las opciones. Se aplican de inmediato, se pueden combinar y se recuerdan en el navegador.
3. Cerrar con «Cerrar», con Escape o con el mismo botón. El foco vuelve al botón.

| Opción | Control | Efecto |
|---|---|---|
| Tamaño del texto | Botones «Disminuir» y «Aumentar» con el valor visible (100, 125, 150, 175 o 200 %) | Cambia el tamaño de letra de la raíz; todo el texto está en `rem`, por lo que escala sin `zoom` ni transformaciones. En los límites, el botón queda marcado como no disponible (`aria-disabled`) sin perder el foco |
| Alto contraste | Casilla | Negro sobre blanco en todos los componentes propios: formularios, tablas, botones, insignias (con borde), indicadores, mensajes y diálogos. No afecta a Webpay |
| Mayor espaciado del texto | Casilla | Interlineado 1,6, espacio entre letras 0,12 em, entre palabras 0,16 em y entre párrafos 2 em (valores de WCAG 1.4.12) |
| Resaltar enlaces | Casilla | Enlaces subrayados con 2 px y fondo amarillo; los enlaces con forma de botón muestran un borde punteado |
| Foco reforzado | Casilla | Contorno de 4 px más un anillo blanco y negro, visible sobre cualquier fondo |
| Restablecer preferencias | Botón | Vuelve a los valores predeterminados y borra la clave guardada |

Cada casilla muestra además el texto «Activado» o «Desactivado». Una región de estado anuncia el resultado de cada cambio («Tamaño del texto: 150 %.»).

## Arquitectura

| Archivo | Responsabilidad |
|---|---|
| `public/js/core/preferences.js` | **Única definición** de la clave, los valores predeterminados, los niveles de texto y las opciones. Normaliza y valida, lee y guarda con `try/catch`, convierte las preferencias en atributos y los aplica. Script clásico: expone `globalThis.A4PPreferences` para el panel y las pruebas |
| `public/js/a11y-init.js` | Script clásico en `<head>`: aplica lo guardado **antes de dibujar la página**, sin parpadeo. Es un archivo externo porque la CSP no permite scripts en línea |
| `public/js/components/a11y-panel.js` | Botón, panel y eventos. Se inicializa **una sola vez** desde `app.js` y se inserta **fuera de `<main>`**, así que el enrutador no lo vuelve a dibujar |
| `public/css/a11y.css` | Traduce los atributos (`data-texto`, `data-contraste`, `data-espaciado`, `data-enlaces`, `data-foco`) en variables de `tokens.css` y reglas puntuales; estilos del panel; hoja inferior en pantallas angostas; oculto al imprimir |
| `tests/preferencias.test.mjs` | Pruebas automáticas de la lógica de preferencias |

Las preferencias se aplican como atributos de `<html>`: cambiar una opción **no vuelve a dibujar la vista**, por lo que lo escrito en un formulario se conserva.

## Persistencia

- Clave `a4p-accesibilidad` en `localStorage`, con un JSON como `{"texto":150,"contraste":true,"espaciado":false,"enlaces":false,"foco":true}`.
- Solo se guardan claves conocidas con valores permitidos; cualquier otra cosa se descarta.
- Datos corruptos, valores fuera de rango o un navegador sin almacenamiento disponible: se usan los valores predeterminados sin errores. Si no se puede guardar, la opción se aplica igual y el panel avisa que solo durará mientras la página esté abierta.
- Con los valores predeterminados no se guarda nada (restablecer borra la clave).
- Las preferencias se mantienen al recargar, entre el área pública y la administrativa, y entre pestañas del mismo navegador (evento `storage`).
- No es fuente de verdad de datos del negocio ni guarda datos personales.

## Accesibilidad del propio panel

| Requisito | Implementación |
|---|---|
| Controles nativos | `button` y `input type="checkbox"` con `label`; agrupación con `fieldset`/`legend` y `role="group"` para el tamaño |
| Estado del botón activador | `aria-expanded` y `aria-controls` |
| Nombres accesibles | «Accesibilidad»; «Disminuir/Aumentar tamaño del texto»; «Cerrar panel de accesibilidad». Cada nombre contiene el texto visible |
| Anuncios | Región `role="status"` dentro del panel |
| Teclado | Abrir con Enter o Espacio; recorrer con Tab y Shift+Tab; activar casillas con Espacio; Escape cierra y devuelve el foco al botón |
| Sin trampas | Panel no modal: Tab sale del panel con normalidad |
| Con todas las preferencias activas | Probado con texto al 200 %, alto contraste, espaciado, enlaces y foco reforzado a la vez |
| Ventana modal | Mientras la confirmación de adopción está abierta (`showModal()`), el resto de la página queda inerte y el panel no se puede usar; las preferencias ya aplicadas siguen activas dentro del diálogo |
| Tamaño del objetivo | Botón de 52×52 px (fijo en px para no crecer con el texto y tapar contenido); opciones de 44 px de alto |

## Diferencias respecto de la propuesta de la auditoría

| Propuesta | Implementado | Motivo |
|---|---|---|
| Niveles 100/112/125/150 % | 100/125/150/175/200 % | Lo exige el enunciado de la semana 7 (hasta 200 %) |
| Interruptores con `aria-pressed` | Casillas de verificación nativas | Controles nativos sin ARIA adicional; el estado se anuncia de forma estándar |
| Espaciado 1,8 / 0,05 em / 0,1 em | 1,6 / 0,12 em / 0,16 em / párrafos 2 em | Valores de prueba de WCAG 1.4.12 |
| JSON con versión `"v":1` | Sin campo de versión | La normalización descarta claves desconocidas; una versión futura puede agregar el campo sin romper la lectura |
