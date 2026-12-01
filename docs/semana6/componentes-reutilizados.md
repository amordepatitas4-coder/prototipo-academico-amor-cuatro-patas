# Componentes reutilizados del sistema original

El prototipo reutiliza componentes del frontend del sistema de gestión de la Fundación (MVP interno). Se copiaron al prototipo; **el repositorio original no se modificó**. Cada archivo indica su origen en el encabezado.

## Reutilizados sin cambios de lógica

| Archivo del prototipo | Contenido | Ajuste realizado |
|---|---|---|
| `js/core/format.js` | Formato de fechas, montos en CLP, RUT y fechas ISO (`todayISO`, `monthRangeISO`) | Ninguno |
| `js/core/domain.js` | Constantes de estados, sexos, tamaños y esterilización alineadas con los CHECK de la base | Ninguno |
| `js/core/images.js` | Validación de tipo y tamaño; conversión a WebP antes de subir | Ninguno |
| `js/core/router.js` | Enrutador por hash con parámetros (`:id`) y consulta (`?volver=`) | Ninguno |
| `js/core/session.js` | Inicio y cierre de sesión, verificación de usuaria activa en `public.usuario`, renovación | Ninguno |
| `js/core/forms.js` | `bindForm`: captura de `FormData` antes de bloquear, validación, prevención de doble envío, errores junto al campo | Ruta de importación de `ui.js` |
| `js/modules/animals/logic.js` | Normalización y validación de microchip, nombres de animal | Rutas de importación |
| `js/modules/adoptions/logic.js` | RUT (dígito verificador, normalización, duplicados) y elegibilidad `canAdopt` | Rutas de importación |
| `js/modules/expenses/logic.js` | `parseAmount`, validación de gasto y de asignaciones | Rutas de importación |

## Adaptados

| Archivo | Origen | Cambio |
|---|---|---|
| `js/core/errors.js` | Traducción de errores de Supabase | Se quitaron los mensajes de Google Drive y Edge Functions (fuera del alcance); se conservan los de UNIQUE, CHECK, permisos, red y autenticación |
| `js/components/ui.js` | Plantillas con escape de HTML, toasts, estados de carga y error | La confirmación usa `<dialog>` nativo; se agregó `errorState` con botón «Reintentar» |

## Reutilizados desde la base de datos

| Elemento | Uso |
|---|---|
| RPC `registrar_animal` | Alta de animal con estado inicial e historial |
| RPC `registrar_adopcion` | Adopción, cambio de estado y cierre de permanencia en una transacción |
| RPC `asignar_gasto_animal` | Asignación con bloqueo del gasto y control del saldo |
| Políticas RLS y permisos por columna | Autorización sin lógica adicional en el frontend |
| Bucket `fotos-animales` | Fotografía principal con URL firmada |

## Reutilizados de la semana 5

| Elemento | Ubicación actual |
|---|---|
| Hoja de estilos e identidad visual | `public/css/base.css` (sin cambios) |
| Catálogo de aportes, carrito y comprobantes | `public/js/modules/public/portal.js` (reorganizado como módulo) |
| Integración Webpay Plus | `src/webpay.js` (misma lógica; cambios en la tabla de modificaciones) |

## Componentes nuevos de la semana 6

`components/fields.js` (campos con etiqueta, ayuda y error), `components/badges.js` (insignias de estado), `services/*.js` (acceso a datos por entidad), `modules/*/rules.js` (reglas de entrada por formulario), `modules/reports/logic.js` (criterios de excepciones), `src/index.js` (rutas del Worker) y `tools/dev-server.mjs` (servidor local).
