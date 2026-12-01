# Matriz de métodos de entrada, controles internos y controles GUI

## 1. Ciclo de datos

Captura → Entrada → Validación → Procesamiento → Almacenamiento → Salida

| Etapa | Implementación |
|---|---|
| Captura | La usuaria escribe, selecciona en listas o calendarios, busca registros existentes o adjunta una fotografía |
| Entrada | `FormData` completo antes de bloquear controles (`core/forms.js`); normalización de RUT, microchip y montos |
| Validación | `rules.js` y `logic.js` de cada módulo; atributos nativos (`required`, `min`, `max`, `maxlength`) |
| Procesamiento | `services/` → PostgREST o RPC; transacciones en PostgreSQL |
| Almacenamiento | Tablas con PK, FK, UNIQUE, CHECK y NOT NULL; RLS por usuaria activa |
| Salida | Mensajes, ficha del animal, listados, panel de indicadores y reportes imprimibles |

## 2. Métodos de entrada

| Método | Dónde se usa | Beneficio |
|---|---|---|
| Teclado (texto libre) | Nombres, descripciones, observaciones, RUT, teléfono, correo | Datos propios de cada registro, con largo máximo controlado |
| Listas desplegables desde catálogos | Especie, rango etario, tipo de atención, categoría de gasto, estado | Solo valores existentes; evita errores de digitación |
| Listas con registros existentes | Animal (atenciones, adopciones, gastos) y adoptante (adopciones) | No se vuelve a escribir información ya almacenada |
| Calendario (`type="date"`) | Fechas de rescate, nacimiento, atención, control, adopción y gasto | Formato uniforme; `max` impide fechas futuras |
| Campos numéricos | Edad (`number`, 18–110), microchip y montos (`inputmode="numeric"`) | Teclado numérico en celulares y rangos controlados |
| Búsqueda | Animales, adoptantes y filtros de listados | Recuperar registros sin conocer su identificador |
| Botones y controles gráficos | Agregar al carrito, agregar o quitar filas de asignación, mostrar u ocultar contraseña | Acciones explícitas con etiquetas accesibles |
| Carga de archivo | Fotografía del animal (JPG, PNG o WebP) | Se optimiza a WebP antes de subirla |
| Generación automática | Número de ficha y estado inicial (RPC), fecha de registro, `id` de identidad, orden de Webpay | La usuaria no ingresa datos que el sistema puede generar |

## 3. Controles internos

| Control | Interfaz (frontend) | Procesamiento y almacenamiento (ya existentes en la base) |
|---|---|---|
| Autenticación | Formulario de acceso y sesión persistente | Supabase Auth (JWT) |
| Autorización | Rutas `#/admin/*` protegidas; verificación de usuaria activa | RLS `es_usuario_activo()` en 30 tablas; permisos por tabla, columna y función |
| Campos obligatorios | Marca * y mensajes junto al campo | `NOT NULL` (p. ej. `animal.sexo`, `gasto.descripcion`) |
| Formatos | RUT con dígito verificador, microchip de 15 dígitos, correo, teléfono | `chk_animal_microchip`; tipos `date`, `bigint` |
| Longitudes | `maxlength` y mensajes de máximo | `varchar(n)` |
| Rangos | Edad 18–110, montos enteros > 0 | `chk_adoptante_edad`, `chk_gasto_monto`, `chk_animal_gasto_monto` |
| Fechas | No futuras; nacimiento ≤ rescate; próximo control ≥ atención; adopción ≥ rescate y ≥ ingreso a hogar | `chk_animal_fechas`, `chk_atencion_proximo_control`; validaciones dentro de `registrar_adopcion` |
| Duplicados | RUT con cualquier formato comparado con los existentes | `uq_adoptante_rut`, `uq_animal_microchip`, `uq_animal_gasto`, `uq_adopcion_animal_activa` |
| Integridad referencial | Solo se ofrecen registros existentes en las listas | 35 FK: 23 con `ON DELETE RESTRICT` y 12 con `CASCADE` (tablas de asociación con archivos y `usuario` → `auth.users`) |
| Reglas de negocio | Solo animales elegibles para adopción; avisos de estado; monto del gasto ≥ lo asignado | `registrar_adopcion`, `registrar_animal`, `asignar_gasto_animal` (transacciones con bloqueo) |
| Envíos múltiples | `bindForm` bloquea el botón mientras procesa; el pago deshabilita el botón al redirigir | Índices únicos parciales impiden duplicar adopciones activas |
| Confirmación | Diálogo antes de registrar una adopción | — |
| Errores de Supabase | Traducción de códigos `23505`, `23514`, `23503`, `42501`, `P0001` y de red | Mensajes de `RAISE EXCEPTION` de las RPC |
| Modificaciones no autorizadas | El estado del animal no es editable en el formulario | `GRANT UPDATE` solo en 16 columnas de `animal` (15 descriptivas y `foto_principal_path`); `id_estado_actual` solo cambia por RPC |
| Eliminación con dependencias | La interfaz no ofrece eliminar | Sin permisos `DELETE` sobre tablas para la usuaria autenticada; FK `RESTRICT` en las tablas principales |
| Pagos | Monto máximo de prueba; correo ficticio | Worker: validación de monto, firma HMAC, confirmación con Transbank, comprobante firmado |

## 4. Controles GUI

| Control | Implementación |
|---|---|
| Formularios por secciones | `fieldset` y `legend`: Identificación, Rescate, Salud, Descripción, Fotografía, Contacto, Asignación |
| Etiquetas descriptivas | `label for` en todos los campos; ayudas con `aria-describedby` |
| Campos obligatorios | Asterisco y nota «Campo obligatorio» |
| Listas, fechas y números | `select`, `input type="date"`, `type="number"`, `inputmode="numeric"` |
| Buscadores | `type="search"` con contador de resultados (`aria-live`) |
| Botones | Guardar, Cancelar, Editar y Ver con jerarquía visual (principal o secundario) |
| Ayuda contextual | Ejemplos de formato (RUT, teléfono, montos) y reglas (próximo control, saldo disponible) |
| Validación cercana al campo | Mensaje bajo el campo, borde rojo y `aria-invalid`; el foco va al primer error |
| Indicadores de carga | Spinner y texto en el botón («Guardando…»); estados de carga en las vistas |
| Mensajes de éxito y error | Toasts (`role="status"` / `role="alert"`) y alertas en el formulario |
| Confirmaciones | `<dialog>` nativo para la adopción |
| Navegación consistente | Menú por área con la sección actual marcada (`aria-current`), enlace para saltar al contenido |
| Diseño adaptable | Grillas `auto-fit`, tablas con desplazamiento, sin desbordes a 375 px |
| Teclado y foco | Orden natural de tabulación, foco visible (`outline` de 3 px), foco en el título de cada vista |
| Contraste y legibilidad | Paleta de la semana 5 (#780205 sobre blanco), texto de 14–16 px |
