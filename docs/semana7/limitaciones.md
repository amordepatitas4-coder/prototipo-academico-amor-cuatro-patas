# Limitaciones – Semana 7

## De la verificación

- **Sin afirmación de cumplimiento.** Este trabajo no afirma el cumplimiento completo de WCAG 2.2 ni de la Ley N.º 20.422, y no constituye una certificación ni una evaluación legal.
- **Sin sesión real.** Las vistas administrativas se probaron cargándolas sin sesión: RLS no entrega filas, así que no se verificaron tablas con muchos registros, fichas con datos, el flujo completo de adopción, el guardado real de formularios ni la persistencia de preferencias al pasar al área administrativa.
- **Sin lector de pantalla.** Los nombres, descripciones y regiones de anuncio se inspeccionaron en el DOM; no se comprobó lo que anuncian NVDA, Narrador u otros lectores.
- **Un solo navegador.** Solo Chromium (panel de navegador de Claude). No se probaron Firefox, Safari ni dispositivos móviles reales.
- **Sin Lighthouse ni axe.** No se agregaron dependencias para ejecutarlos.
- **Sin pruebas con usuarios.** La validación de factores humanos con personas (P-18) está pendiente.
- **Zoom aproximado.** Los zooms de 200 % y 400 % se aproximaron con un ancho de 320 px y con el tamaño de texto del panel.
- **Contraste calculado.** Se calcularon los colores declarados y computados; el texto sobre degradados se evaluó con el color base, no píxel a píxel.

## Del diseño

- **Webpay** es un sitio externo de Transbank: el panel y el alto contraste no se aplican allí.
- **Media queries en `em`:** los cortes de diseño responden al tamaño de letra del navegador y al ancho de la ventana, no al tamaño elegido en el panel. Para que el contenido se adapte con texto grande se usaron grillas flexibles y un contenedor con consulta de tamaño en el carrito.
- **Tablas administrativas** con muchas columnas se desplazan horizontalmente dentro de su contenedor (excepción de WCAG 1.4.10 para tablas de datos); solo la tabla del carrito se apila.
- **Aviso de cambios sin guardar:** al cancelar la salida se restaura la dirección anterior con `history.replaceState`; si la salida fue con el botón Atrás, el historial puede conservar una entrada repetida. El aviso del navegador al cerrar la pestaña (`beforeunload`) usa el texto propio de cada navegador.
- **Preferencias por navegador:** se guardan en `localStorage` del dispositivo; no se sincronizan entre dispositivos ni se asocian a la cuenta (no se modificó la base de datos).
- **Atajos de teclado y ayudas:** fuera del alcance de la semana 7.

## Del proceso

- Los cambios están en commits locales de `develop`, **sin publicar**: Cloudflare publica automáticamente esa rama, por lo que no se subió. No se fusionó con `main` ni se creó la etiqueta `v0.7.0`.
- El informe completo de la auditoría se conserva solo en la carpeta local (no versionado); [auditoria-inicial.md](auditoria-inicial.md) lo resume.
