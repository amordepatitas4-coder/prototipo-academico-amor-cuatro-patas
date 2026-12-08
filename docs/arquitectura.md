# Arquitectura del prototipo académico

## 1. Arquitectura general

El prototipo sigue una arquitectura **cliente-servidor** con tres participantes:

```
Navegador (public/)  ──HTTPS──►  Cloudflare Worker (src/)  ──HTTPS──►  Webpay Plus (integración)
        │                                │
        │                                └── /js/config/env.js: configuración pública de Supabase
        │
        └──HTTPS (supabase-js, JWT de la sesión)──►  Supabase: Auth · PostgREST · PostgreSQL · Storage
```

- **Cloudflare Static Assets** publica `public/`. El Worker solo atiende las rutas que no son archivos: `/js/config/env.js`, `/test` y `/api/*`.
- **Supabase** es el servidor de datos. El navegador consulta y escribe con la sesión de la usuaria; la autorización la aplican la base de datos y sus políticas RLS, no la interfaz.
- **Webpay Plus** se integra exclusivamente desde el Worker, que guarda los secretos y firma las órdenes.

## 2. Separación lógica por capas

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Presentación | `public/index.html`, `public/css/`, `public/js/components/`, vistas de `public/js/modules/*/` | Interfaces, formularios, tablas, reportes, mensajes y estilos |
| Aplicación | `public/js/app.js`, `public/js/core/` (router, session, forms), `modules/*/rules.js` y `logic.js` | Navegación, protección de rutas, coordinación de eventos, captura y validación de entradas |
| Acceso e integración | `public/js/config/`, `public/js/services/`, `src/` | Cliente Supabase centralizado, consultas por entidad, llamadas RPC, Storage e integración con Webpay |
| Datos | Supabase (`supabase/*.sql`) | Tablas, PK, FK, UNIQUE, CHECK, NOT NULL, funciones RPC, trigger y políticas RLS |

Las reglas de negocio críticas permanecen en PostgreSQL (funciones `registrar_animal`, `registrar_adopcion`, `asignar_gasto_animal`, restricciones e índices únicos parciales). El frontend las **anticipa** para orientar a la usuaria, pero no las reemplaza.

## 3. Estructura de carpetas y responsabilidades

```
public/
  index.html                Punto de entrada único (área pública y administrativa)
  _headers                  Encabezados de seguridad de los archivos estáticos (CSP, X-Frame-Options…)
  css/  tokens.css          Variables de diseño: colores, bordes, foco y radios (semana 7)
        base.css            Identidad visual de la semana 5, con variables y tipografía en rem
        layout.css          Estructura: banda de prueba, encabezado, navegación, vistas e indicador de foco
        components.css      Insignias, alertas, tablas, toasts, diálogos
        forms.css           Formularios, campos obligatorios y mensajes de validación
        a11y.css            Panel de accesibilidad y preferencias visuales (semana 7)
  js/a11y-init.js           Aplica las preferencias visuales antes de dibujar la página (script clásico)
  js/app.js                 Arranque, rutas, títulos de pestaña, aviso de cambios sin guardar y control de acceso
  js/config/                supabase-client.js (cliente único) · env.js (lo genera el Worker)
  js/core/                  router · session · forms · errors · format · domain · images ·
                            preferences (preferencias de accesibilidad) · unsaved (cambios sin guardar) ·
                            list-state (filtros de listados en la dirección)
  js/components/            ui (plantillas seguras, toast, confirmación, anuncios) · fields · badges · a11y-panel
  js/services/              catalogs · animals · health · adoptions · expenses · reports
  js/modules/public/        portal.js: inicio, aportes, carrito, pago y comprobantes (semana 5)
  js/modules/auth/          login.js
  js/modules/dashboard/     dashboard.js
  js/modules/<entidad>/     <entidad>.js (vistas) · rules.js (reglas de entrada) · logic.js (lógica reutilizada)
  js/modules/reports/       reports.js · logic.js (criterios de excepciones)
src/index.js                Rutas del Worker y configuración pública de Supabase
src/webpay.js               Integración Webpay Plus (lógica de la semana 5)
supabase/                   Scripts 01–07 de la base académica
tests/                      Pruebas automáticas (node --test)
tools/dev-server.mjs        Servidor local que emula Static Assets
```

## 4. Flujo de autenticación

1. La usuaria ingresa correo y contraseña en `#/login`. `forms.js` valida los campos obligatorios y el formato del correo antes de enviar.
2. `session.signIn` llama a `supabase.auth.signInWithPassword`. Las credenciales incorrectas se traducen a «Correo o contraseña incorrectos».
3. Con la sesión obtenida, `session.js` consulta `public.usuario`. Si la fila no es visible o `activo = false`, cierra la sesión local e informa que la cuenta no está habilitada.
4. `supabase-js` persiste y renueva el token. Al recargar, el evento `INITIAL_SESSION` recupera la sesión; la renovación periódica vuelve a verificar que la usuaria siga activa.
5. `app.js` protege las rutas `#/admin/*`: sin sesión activa redirige a `#/login?volver=…`. La protección efectiva está en la base: sin un JWT de usuaria activa, RLS no entrega filas, y los permisos rechazan las escrituras y las RPC.
6. «Cerrar sesión» invalida la sesión local y vuelve al formulario de acceso.

## 5. Flujo de captura, validación y procesamiento

```
Captura (teclado, listas, calendario, archivo)
  → Entrada: FormData sin deshabilitar los campos (forms.js)
  → Validación de interfaz: rules.js / logic.js (obligatorios, formatos, rangos, fechas, duplicados)
  → Bloqueo del botón (evita doble envío) y confirmación si la operación cambia estados
  → Procesamiento: services/ → PostgREST o RPC (transacción en PostgreSQL)
  → Almacenamiento: restricciones PK/FK/UNIQUE/CHECK/NOT NULL y políticas RLS
  → Salida: mensaje de éxito o error junto al campo · listados · ficha · panel · reportes
```

Los errores de la base (por ejemplo `23505` de `uq_adoptante_rut`, `23514` de un CHECK o el mensaje de una RPC) se traducen en `core/errors.js` a mensajes comprensibles.

## 6. Comunicación con Supabase

- Un único cliente (`js/config/supabase-client.js`), creado con la URL y la **clave publicable** que entrega el Worker. La clave `service_role` no se usa en ningún componente.
- `services/` concentra las consultas: columnas explícitas, uniones con nombre de FK (`estado:estado!fk_animal_estado_actual(...)`) y llamadas RPC con todos sus parámetros.
- Escrituras directas solo donde los permisos de la base lo autorizan: `atencion_sanitaria`, `adoptante`, `gasto` y 16 columnas de `animal` (15 descriptivas y la ruta de la fotografía). Los cambios de estado, las adopciones y las asignaciones de gasto pasan por RPC.
- La fotografía se guarda en el bucket privado `fotos-animales` (`animales/{id}/principal.webp`) y se muestra con URL firmada temporal.

## 7. Integración con Webpay

Se conserva la lógica de la semana 5:
- `POST /api/create` valida el monto (1 a 100.000) y firma con HMAC la orden, la sesión, el monto y el modo.
- Webpay vuelve a `/api/return?state&sig`. El Worker verifica la firma, confirma la transacción con Transbank y compara orden, sesión y monto.
- El portal recibe un comprobante firmado y lo valida en `/api/receipt` antes de mostrarlo.

Cambios de la semana 6:
- La URL de retorno se toma de `APP_ORIGIN` (dirección del Worker nuevo).
- Los archivos del sitio ya no van incrustados en el Worker.

## 8. Decisiones de diseño

| Decisión | Justificación |
|---|---|
| Static Assets en lugar de archivos incrustados en el Worker | Permite un frontend modular sin duplicar código dentro del Worker; el Worker queda enfocado en la integración |
| Configuración de Supabase entregada por el Worker | No se guardan valores en el código del frontend y el Worker impide exponer una clave secreta |
| Reutilizar `session`, `forms`, `errors`, `format` y la lógica de validación del sistema original | Reglas ya probadas y alineadas con las restricciones de la base; menos duplicación |
| Reglas de negocio en PostgreSQL y validación anticipada en la interfaz | La integridad no depende del navegador; la interfaz evita errores y orienta a la usuaria |
| Sin frameworks ni dependencias de compilación | Coherente con la semana 5; despliegue y mantenimiento simples |
| CSP sin `unsafe-inline` | Reduce el riesgo de XSS; por eso no hay estilos ni manejadores en línea |
| Hash routing (`#/…`) | Funciona con archivos estáticos sin configuración de rutas en el servidor |
| Sin eliminación de registros en la interfaz | La base no otorga DELETE sobre las tablas y las FK principales usan RESTRICT, para conservar la trazabilidad |

## 9. Relación con ISO/IEC 25010:2023

| Característica | Cómo la apoya la arquitectura |
|---|---|
| Adecuación funcional | Módulos por funcionalidad y RPC que ejecutan los procesos completos |
| Eficiencia de desempeño | Consultas con columnas explícitas, conteos con `head`, catálogos en caché por sesión, filtros en memoria sobre listas acotadas |
| Compatibilidad | Contratos estables con Supabase (PostgREST/RPC) y Webpay; el Worker aísla la integración |
| Capacidad de interacción | Componentes uniformes, validación junto al campo, estados de carga, confirmaciones y foco visible |
| Fiabilidad | Transacciones en la base, prevención de doble envío y manejo centralizado de errores |
| Seguridad | Auth, verificación de usuaria activa, RLS, permisos por columna, CSP, secretos solo en el Worker, firma HMAC |
| Mantenibilidad | Capas separadas, servicios por entidad, reglas puras probadas con `node:test` |
| Flexibilidad | Diseño adaptable y configuración por variables para publicar en otro entorno |

El detalle está en [semana6/matriz-iso25010.md](semana6/matriz-iso25010.md). El prototipo aplica criterios de la norma; no está certificado.
