# Modificaciones respecto del prototipo de la semana 5

La semana 5 está conservada en la rama `main` y en la etiqueta `v0.5.0`. La semana 6 se desarrolla en `develop` sobre la misma estructura, sin carpetas duplicadas por semana.

## Reorganización de archivos

| Semana 5 | Semana 6 | Motivo |
|---|---|---|
| `index.html` | `public/index.html` | Punto de entrada único publicado como Static Assets |
| `styles.css` | `public/css/base.css` | Se conserva intacto; los estilos nuevos van en `layout.css`, `components.css` y `forms.css` |
| `script.js` | `public/js/modules/public/portal.js` | Módulo ES integrado al enrutador |
| `worker.js` | `src/webpay.js` + `src/index.js` | Separar la integración de pagos de las rutas del Worker |
| `base_datos/` (local, no incluida en `v0.5.0`) | `supabase/` | Scripts de la base académica versionados con un nombre estándar |
| — | `tests/`, `tools/`, `docs/`, `package.json` | Pruebas, servidor local y documentación |

## Cambios funcionales

| Área | Cambio |
|---|---|
| Área pública | Se mantienen inicio, aportes, carrito, pago y comprobantes. Se agregó el botón «Acceso administración» |
| Carrito | La validación del correo se muestra junto al campo en lugar de `alert` |
| Navegación | Enrutador por hash (`#/aportes`, `#/carrito`…) con la sección actual marcada |
| Autenticación | Nuevo: inicio y cierre de sesión con Supabase Auth; rutas `#/admin/*` protegidas |
| Administración | Nuevo: panel, animales, atenciones, adoptantes, adopciones, gastos y reportes |
| Accesibilidad | Enlace para saltar al contenido, foco visible, `aria-*` en formularios y mensajes |

## Cambios en el Worker

| Cambio | Detalle |
|---|---|
| Archivos estáticos | Ya no van incrustados en el Worker; los publica Cloudflare Static Assets (`[assets]` en `wrangler.toml`) |
| Origen de retorno | La constante `ORIGIN` se reemplazó por la variable `APP_ORIGIN`, validada (https y origen exacto) |
| Exportación | `handleWebpay(request, env)` en lugar de `export default`; `src/index.js` enruta `/test` y `/api/*` |
| Configuración pública | Nuevo: `/js/config/env.js` entrega la URL y la clave publicable de Supabase; rechaza claves secretas o `service_role` |
| Lógica de pagos | Sin cambios: validación de monto, firma HMAC, confirmación y comprobante firmado |
| Nombre del Worker | `prototipo-academico-amor-cuatro-patas` (nuevo); el Worker de la semana 5 desplegado no se modificó |

## Seguridad

- Encabezados en `public/_headers`: CSP sin `unsafe-inline`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
- Se eliminaron los estilos y manejadores en línea para cumplir la CSP.
- `.gitignore` excluye `.dev.vars` y `.env`, y permite versionar solo `.dev.vars.example`.
