# Prototipo académico · Fundación Amor de Cuatro Patas

Prototipo desarrollado para la asignatura **Taller de Diseño de Sistemas (ISI601)**, con la Fundación Amor de Cuatro Patas como caso de estudio. Es independiente del sistema real de la Fundación: usa su propio proyecto Supabase, su propio Cloudflare Worker y solo datos ficticios.

> Uso exclusivamente académico. Los pagos se realizan en el ambiente de integración de Transbank, sin cargos reales.

**Prototipo publicado (semana 6):** <https://prototipo-academico-amor-cuatro-patas.amordepatitas4.workers.dev/>

## Versiones

| Versión | Rama / etiqueta | Alcance |
|---|---|---|
| Semana 5 | `main`, etiqueta `v0.5.0` | Salidas del sistema: portal público, catálogo de aportes, carrito, comprobantes, reportes de demostración y Webpay Plus en integración |
| Semana 6 | `main`, etiqueta `v0.6.0` (desarrollo en `develop`) | Entradas del sistema: autenticación, formularios de animales, atenciones, adoptantes, adopciones y gastos; panel y reportes con datos reales; controles internos y controles GUI |
| Semana 7 | `develop` (en revisión; aún sin fusionar ni etiquetar) | Reglas de diseño de interfaz, factores humanos, ergonomía, inclusión y accesibilidad: correcciones de accesibilidad, mejoras de usabilidad, estilos con variables y `rem`, y panel de accesibilidad |

## Evolución en la semana 7

La semana 7 no agrega funciones de negocio: mejora **cómo** se usa el prototipo. Se mantuvieron sin cambios la base de datos, las RPC, las políticas RLS, las reglas de negocio, los servicios de datos, la autenticación, Webpay y el Worker.

- **Accesibilidad base:** contraste de textos, bordes de campos y foco; indicador de foco único; foco que no se pierde al cancelar una confirmación ni al quitar aportes; diálogo con nombre accesible; mensajes emergentes que se pueden cerrar; nombres contextuales en «Ver», «Editar» y «Revisar»; leyendas en las tablas; carrito sin desborde a 320 px.
- **Usabilidad (reglas de Nielsen):** título de pestaña por vista, lenguaje sin tecnicismos («Webpay – Ambiente de prueba», «Comprobantes de aportes»), botón «Ver reporte», filtros que se conservan al volver de una ficha, «Volver al listado» y aviso de cambios sin guardar.
- **Estilos:** variables de diseño en `public/css/tokens.css` (se conservan `#780205` y `#FD054C`), tipografía en `rem` que respeta el tamaño de letra del navegador y diseño adaptable sin dimensiones rígidas.
- **Panel de accesibilidad:** botón azul abajo a la izquierda con tamaño de texto de 100 a 200 %, alto contraste, mayor espaciado, enlaces resaltados, foco reforzado y restablecer. Las preferencias se recuerdan en el navegador.
- **Pruebas:** 23 pruebas automáticas (10 nuevas) y pruebas en el navegador con teclado, 320 px, texto al 200 % y opciones combinadas.

Documentación de la semana 7 en [docs/semana7/](docs/semana7/):

| Documento | Contenido |
|---|---|
| [auditoria-inicial.md](docs/semana7/auditoria-inicial.md) | Resumen de la auditoría inicial (hallazgos H-01 a H-21 y mejoras M-01 a M-20) |
| [matriz-nielsen.md](docs/semana7/matriz-nielsen.md) | Diez reglas de Nielsen, antes y después |
| [usuarios-factores-humanos.md](docs/semana7/usuarios-factores-humanos.md) | Tipos de usuarios y factores humanos |
| [ergonomia.md](docs/semana7/ergonomia.md) | Ergonomía aplicada |
| [inclusion-accesibilidad.md](docs/semana7/inclusion-accesibilidad.md) | Fundamento de inclusión y accesibilidad (Ley N.º 20.422, accesibilidad y diseño universal) |
| [panel-accesibilidad.md](docs/semana7/panel-accesibilidad.md) | Uso, arquitectura y accesibilidad del panel |
| [matriz-wcag.md](docs/semana7/matriz-wcag.md) | Criterios WCAG 2.2 A y AA revisados, antes y después |
| [hallazgos.md](docs/semana7/hallazgos.md) | Hallazgos corregidos y pendientes |
| [casos-de-prueba.md](docs/semana7/casos-de-prueba.md) | Casos P-01 a P-18 y resultados, por tipo de prueba |
| [limitaciones.md](docs/semana7/limitaciones.md) | Limitaciones |

Este trabajo no afirma el cumplimiento completo de WCAG 2.2 ni de la Ley N.º 20.422.

## Funcionalidades de la semana 6

- **Área pública** (sin cuenta): inicio, catálogo de aportes solidarios, carrito, pago con Webpay Plus (integración) y comprobantes firmados. Incluye un botón de acceso a la administración.
- **Autenticación:** inicio y cierre de sesión con Supabase Auth; solo ingresan usuarias activas registradas en `public.usuario`. Las rutas `#/admin/*` están protegidas.
- **Panel de indicadores:** animales registrados, atenciones sanitarias, adopciones vigentes, gastos del mes, animales por estado y próximos controles sanitarios.
- **Animales:** listado con búsqueda y filtros, ficha con historial de estados, registro mediante la RPC `registrar_animal` (estado inicial «Rescatado»), edición de datos descriptivos y fotografía opcional en Storage.
- **Atenciones sanitarias:** registro y edición, con fecha de próximo control.
- **Adoptantes:** registro y edición con validación de RUT y detección de duplicados.
- **Adopciones:** registro con la RPC `registrar_adopcion`, solo para animales elegibles y con confirmación previa.
- **Gastos:** registro y edición; asignación a animales con la RPC `asignar_gasto_animal` y control del saldo disponible.
- **Reportes:** resumen, detalle filtrable y excepciones, imprimibles desde el navegador.
- **Controles:** validación junto al campo, prevención de doble envío, traducción de errores de la base, RLS y permisos por columna en Supabase, CSP sin `unsafe-inline`.

El detalle está en [docs/semana6/](docs/semana6/). Las funcionalidades fuera del alcance y las limitaciones conocidas están en [docs/semana6/limitaciones.md](docs/semana6/limitaciones.md).

## Tecnologías

HTML, CSS y JavaScript con módulos ES, sin frameworks · Cloudflare Workers con Static Assets · Supabase (PostgreSQL, Auth, RLS y Storage) · Webpay Plus (integración) · `node:test` para las pruebas.

## Estructura

```
public/            Frontend publicado como archivos estáticos (index.html, css/, js/)
  css/             tokens.css (variables de diseño), estilos base y a11y.css (preferencias de accesibilidad)
  js/config/       Cliente de Supabase (la URL y la clave las entrega el Worker en /js/config/env.js)
  js/core/         Sesión, rutas, formularios, errores, formato y validaciones compartidas
  js/services/     Acceso a datos por entidad (consultas y funciones RPC de Supabase)
  js/components/   Componentes de interfaz reutilizables (incluye el panel de accesibilidad)
  js/modules/      Módulos funcionales: public, auth, dashboard, animals, health, adopters, adoptions, expenses, reports
src/               Cloudflare Worker: index.js (rutas y configuración) y webpay.js (integración de la semana 5)
supabase/          Scripts 01–07 para crear y verificar la base de datos académica
docs/              Arquitectura y documentación académica (docs/semana6/, docs/semana7/)
tests/             Pruebas automáticas (node --test)
tools/             Servidor local de desarrollo
wrangler.toml      Configuración del Worker
```

La arquitectura completa está en [docs/arquitectura.md](docs/arquitectura.md).

## Base de datos

Los scripts de `supabase/` se ejecutan en orden en el SQL Editor de un proyecto Supabase nuevo (ver [supabase/LEEME.md](supabase/LEEME.md)). El prototipo no modifica la estructura de la base: usa sus restricciones, funciones RPC, trigger y políticas RLS.

## Ejecución local

Requiere Node.js 20 o superior. No hay dependencias que instalar.

```bash
npm run dev
```

Abre `http://localhost:8787`. El servidor local sirve `public/` y entrega las demás rutas al Worker real, con las variables de `wrangler.toml`. Para probar Webpay en local, copia `.dev.vars.example` como `.dev.vars` y completa los secretos (el archivo está excluido de Git).

```bash
npm test
```

## Publicación en Cloudflare (Worker nuevo, independiente de la semana 5)

El Worker de la semana 5 (`webpay-test`) no se modifica. Este prototipo se publica con otro nombre: `prototipo-academico-amor-cuatro-patas`.

Hay dos formas de publicar. La opción A es la recomendada.

### Opción A: desde GitHub (despliegue automático)

Cloudflare Workers Builds publica el Worker cada vez que se sube un commit a la rama de producción.

1. **Subir la rama** a GitHub:
   ```bash
   git push -u origin develop
   ```
2. En Cloudflare: **Workers & Pages → Create → Import a repository**. Autorizar el acceso a GitHub y elegir `amordepatitas4-coder/prototipo-academico-amor-cuatro-patas`.
3. **Configurar el proyecto:**
   | Campo | Valor |
   |---|---|
   | Nombre del Worker | `prototipo-academico-amor-cuatro-patas` (debe coincidir con `name` en `wrangler.toml`) |
   | Rama de producción | `develop` mientras el prototipo está en revisión; `main` después de validarlo y fusionarlo |
   | Comando de build | vacío (no hay compilación) |
   | Comando de deploy | `npx wrangler deploy` |
4. Guardar y desplegar. Al terminar, copiar la URL asignada (`https://prototipo-academico-amor-cuatro-patas.TU-SUBDOMINIO.workers.dev`).
5. **Cargar los secretos** en el Worker: **Settings → Variables and Secrets → Add**, tipo *Secret*:
   - `TBK_API_KEY`: la llave secreta de integración que Transbank publica para el comercio de pruebas `597055555532`. Es la misma que usa el Worker de la semana 5.
   - `ORDER_SIGNING_SECRET`: una cadena aleatoria nueva (ver el comando de generación en la opción B, paso 4).

   Los secretos se conservan entre despliegues y nunca se guardan en GitHub.
6. **Actualizar `APP_ORIGIN`** en `wrangler.toml` con la URL del paso 4: con `https://`, sin barra final y sin rutas. Hacer commit y push; Cloudflare vuelve a publicar automáticamente.
7. **Verificar** como en la opción B, paso 6.

Cada despliegue aplica las variables de texto de `wrangler.toml` y reemplaza las que se hayan cambiado en el panel; por eso esas variables se modifican siempre en el archivo. Todo lo que se sube a la rama de producción se publica de inmediato.

### Opción B: desde el computador con Wrangler

1. **Iniciar sesión en Cloudflare** desde la carpeta del repositorio:
   ```bash
   npx wrangler login
   ```
2. **Primer despliegue**, para obtener la dirección del Worker:
   ```bash
   npx wrangler deploy
   ```
   Al terminar, Wrangler muestra una URL como `https://prototipo-academico-amor-cuatro-patas.TU-SUBDOMINIO.workers.dev`. Cópiala.
3. **Actualizar `APP_ORIGIN`** en `wrangler.toml` con esa URL exacta: con `https://`, sin barra final y sin rutas. Webpay usa esta dirección para volver al prototipo.
4. **Cargar los secretos** (Wrangler los pide por teclado; nunca se escriben en archivos):
   ```bash
   npx wrangler secret put TBK_API_KEY
   ```
   ```bash
   npx wrangler secret put ORDER_SIGNING_SECRET
   ```
   - `TBK_API_KEY`: la llave secreta de integración que Transbank publica para el comercio de pruebas `597055555532`. Es la misma que usa el Worker de la semana 5.
   - `ORDER_SIGNING_SECRET`: una cadena aleatoria nueva. Puedes generarla con:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
5. **Desplegar nuevamente** para aplicar `APP_ORIGIN`:
   ```bash
   npx wrangler deploy
   ```
6. **Verificar**:
   - `https://…workers.dev/api/health` debe responder `{"configured":true,"environment":"integration"}`.
   - `https://…workers.dev/js/config/env.js` debe mostrar la URL del proyecto Supabase académico.
   - Iniciar sesión con la cuenta de prueba y ejecutar los casos de [docs/semana6/casos-de-prueba.md](docs/semana6/casos-de-prueba.md).
7. **Supabase** (opcional): en Authentication → URL Configuration, registrar la URL del Worker como *Site URL*.

Variables del Worker:

| Variable | Tipo | Dónde se define |
|---|---|---|
| `TBK_API_URL`, `TBK_COMMERCE_CODE` | Texto (integración) | `wrangler.toml` |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Texto público (protegido por RLS) | `wrangler.toml` |
| `APP_ORIGIN` | Texto | `wrangler.toml` (opción A paso 6, opción B paso 3) |
| `TBK_API_KEY`, `ORDER_SIGNING_SECRET` | **Secretos** | Panel de Cloudflare (opción A) o `wrangler secret put` (opción B) |

El Worker solo entrega al navegador una clave pública de Supabase: si se configura una clave secreta, responde con valores vacíos. La clave `service_role` nunca se usa.

## Documentación de la semana 6

En [docs/semana6/](docs/semana6/): inventario de formularios, matriz de métodos de entrada y controles, matriz ISO/IEC 25010, casos de prueba con resultados, componentes reutilizados, cambios respecto de la semana 5 y limitaciones.
