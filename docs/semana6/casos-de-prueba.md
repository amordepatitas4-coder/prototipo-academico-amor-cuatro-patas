# Casos de prueba y resultados

## Tipos de verificación

| Código | Significado |
|---|---|
| **AUT** | Prueba automática (`npm test`, `node:test`) ejecutada |
| **LOC** | Ejecutada en el navegador contra el servidor local (`npm run dev`) |
| **SB** | Ejecutada contra la base académica de Supabase como visitante anónimo (sin sesión) |
| **PUB** | Verificada en el sitio publicado en Cloudflare |
| **MAN** | Pendiente de validación manual: requiere una sesión autenticada o el sitio publicado |

Las pruebas que requieren iniciar sesión no se ejecutaron en esta etapa, porque se realizan con una cuenta de la base académica y quedan a cargo de la responsable del prototipo. Sus pasos y resultados esperados están detallados para ejecutarlas.

**Resultado de `npm test` (01-12-2026):** 13 pruebas, 13 correctas, 0 fallidas.

## Resumen

| ID | Caso | Tipo | Resultado |
|---|---|---|---|
| CP-01 | Acceso público sin autenticación | LOC | Correcto |
| CP-02 | Catálogo y carrito | LOC | Correcto |
| CP-03 | Pago aprobado mediante Webpay | PUB | Correcto según lo informado por la responsable |
| CP-04 | Pago rechazado mediante Webpay | MAN | Pendiente (requiere sitio publicado) |
| CP-05 | Inicio de sesión válido | AUT + MAN | Validación correcta; ingreso real pendiente |
| CP-06 | Inicio de sesión inválido | AUT + LOC + MAN | Validación correcta; credenciales incorrectas pendiente |
| CP-07 | Bloqueo de acceso administrativo sin autenticación | LOC + SB | Correcto |
| CP-08 | Cierre de sesión | MAN | Pendiente |
| CP-09 | Registro correcto de un animal | MAN | Pendiente |
| CP-10 | Validación de campos obligatorios | AUT + LOC | Correcto |
| CP-11 | Registro de atención sanitaria | AUT + MAN | Validación correcta; registro pendiente |
| CP-12 | Registro correcto de un adoptante | MAN | Pendiente |
| CP-13 | Rechazo de RUT inválido | AUT | Correcto |
| CP-14 | Rechazo de RUT duplicado | AUT + MAN | Validación correcta; restricción de la base pendiente |
| CP-15 | Registro correcto de una adopción | MAN | Pendiente |
| CP-16 | Actualización del estado del animal | MAN | Pendiente |
| CP-17 | Rechazo de adopciones incompatibles | AUT + MAN | Validación correcta; rechazo de la RPC pendiente |
| CP-18 | Registro correcto de un gasto | MAN | Pendiente |
| CP-19 | Rechazo de montos inválidos | AUT | Correcto |
| CP-20 | Actualización de reportes e indicadores | AUT + MAN | Criterios correctos; datos reales pendiente |
| CP-21 | Restricción mediante RLS | SB + AUT | Correcto |
| CP-22 | Errores de conexión | AUT + MAN | Traducción correcta; corte de red pendiente |
| CP-23 | Diferentes tamaños de pantalla | LOC | Correcto (375 px y escritorio) |

**Totales:** 9 casos con resultado registrado (CP-01, 02, 03, 07, 10, 13, 19, 21, 23); 7 con la validación ejecutada y la parte con sesión sin resultado registrado; 7 sin resultado registrado.

La responsable informó haber probado manualmente las funcionalidades principales en el sitio publicado. Como no se registró el resultado de cada caso, los casos con sesión iniciada se mantienen como «Pendiente» hasta anotar su resultado.

## Detalle

### CP-01 · Acceso público sin autenticación — LOC · Correcto
- **Pasos:** abrir `http://localhost:8787/#/` sin sesión; recorrer Inicio, Aportes, Carrito y Comprobantes.
- **Esperado:** se muestran sin pedir acceso; el encabezado ofrece «Acceso administración».
- **Obtenido:** las vistas cargan sin errores en la consola, con la CSP activa.

### CP-02 · Catálogo y carrito — LOC · Correcto
- **Pasos:** en Aportes, agregar dos aportes de $10.000; abrir el carrito; enviar con un correo inválido.
- **Esperado:** el contador y el total se actualizan; el correo inválido se informa junto al campo.
- **Obtenido:** total $20.000; mensaje de correo inválido bajo el campo, sin `alert`.

### CP-03 · Pago aprobado — PUB · Correcto (informado)
- **Requisito:** sitio publicado con `TBK_API_KEY`, `ORDER_SIGNING_SECRET` y `APP_ORIGIN` configurados.
- **Pasos:** pagar con la tarjeta de prueba de Transbank para operaciones aprobadas (documentación de integración); autenticar con las credenciales de prueba del formulario de Transbank.
- **Esperado:** vuelve a `#/pago` con «Pago aprobado», orden y monto; aparece en Comprobantes.
- **Verificado:** en local, `/api/health` responde `configured: false` sin secretos (correcto). La prueba automática comprueba que `/api/create` rechaza montos inválidos y exige `APP_ORIGIN` válido, y que un comprobante con firma alterada es rechazado.

### CP-04 · Pago rechazado — MAN · Pendiente
- **Pasos:** usar la tarjeta de prueba de Transbank para operaciones rechazadas, o anular en el formulario de pago.
- **Esperado:** «Pago rechazado» o «Pago anulado»; el carrito se conserva para reintentar.

### CP-05 · Inicio de sesión válido — AUT + MAN
- **AUT:** «Inicio de sesión: campos obligatorios y formato de correo» acepta un correo y contraseña con formato válido.
- **MAN (pasos):** `#/login` → correo y contraseña de una usuaria activa → «Ingresar».
- **Esperado:** redirige a `#/admin` (o a la ruta de `volver`), el menú cambia al área administrativa y se muestra el nombre de la usuaria.

### CP-06 · Inicio de sesión inválido — AUT + LOC + MAN
- **AUT/LOC:** con campos vacíos o correo mal escrito aparecen los mensajes bajo cada campo y no se envía la solicitud. Comprobado en el navegador.
- **MAN:** con una contraseña incorrecta debe mostrarse «Correo o contraseña incorrectos» y conservarse el correo escrito. Con una cuenta inactiva debe informarse que no está habilitada.

### CP-07 · Bloqueo del área administrativa — LOC + SB · Correcto
- **LOC:** abrir `#/admin/animales` sin sesión redirige a `#/login?volver=%2Fadmin%2Fanimales`.
- **SB:** aunque se omitiera la interfaz, las consultas anónimas a `animal`, `adoptante` y `estado` devuelven `[]` por RLS.

### CP-08 · Cierre de sesión — MAN
- **Pasos:** con sesión iniciada, «Cerrar sesión»; luego abrir `#/admin`.
- **Esperado:** vuelve a `#/login`; la ruta administrativa vuelve a pedir acceso.

### CP-09 · Registro correcto de un animal — MAN
- **Pasos:** `#/admin/animales/nuevo` → nombre «Luna Prueba QA», especie, sexo, fecha de rescate de hoy, microchip ficticio de 15 dígitos, fotografía JPG opcional → «Registrar animal».
- **Esperado:** abre la ficha con estado «Rescatado», número de ficha y fotografía. En el historial aparece el estado inicial. Un segundo clic durante el envío no crea un duplicado.

### CP-10 · Campos obligatorios — AUT + LOC · Correcto
- **AUT:** las pruebas de inicio de sesión, animal, atención, adoptante, adopción y gasto comprueban los mensajes de obligatorios.
- **LOC:** al enviar el formulario de animal vacío aparecen los errores junto a especie, sexo y fecha de rescate, y el foco va al primero.

### CP-11 · Registro de atención sanitaria — AUT + MAN
- **AUT:** se exige animal, tipo y fecha; se rechaza fecha futura y próximo control anterior a la atención.
- **MAN:** registrar una atención para «Luna Prueba QA» y comprobar que aparece en su ficha y en el listado.

### CP-12 · Registro correcto de un adoptante — MAN
- **Pasos:** nombre «Adoptante Prueba QA», RUT ficticio válido, edad 30, correo ficticio.
- **Esperado:** aparece en el listado con el RUT con formato.

### CP-13 · Rechazo de RUT inválido — AUT · Correcto
- `12345678-9` se rechaza con «El RUT no es válido» (dígito verificador incorrecto).

### CP-14 · Rechazo de RUT duplicado — AUT + MAN
- **AUT:** `11.111.111-1` se reconoce como duplicado de `11111111-1`; al editar, el propio registro no cuenta como duplicado.
- **MAN:** si dos usuarias registran el mismo RUT a la vez, la base responde `23505` (`uq_adoptante_rut`) y se muestra «Ya existe un adoptante registrado con ese RUT».

### CP-15 · Registro correcto de una adopción — MAN
- **Pasos:** `#/admin/adopciones/nueva` → animal elegible, adoptante, fecha de hoy → confirmar.
- **Esperado:** la adopción aparece «Vigente».

### CP-16 · Actualización del estado del animal — MAN
- **Esperado tras CP-15:** la ficha muestra «Adoptado», con una nueva fila en el historial de estados. Si estaba en un hogar temporal, la permanencia se cierra. El animal sigue activo.

### CP-17 · Rechazo de adopciones incompatibles — AUT + MAN
- **AUT:** un animal «Adoptado» o con adopción vigente no es elegible; se rechazan fechas futuras, anteriores al rescate o al ingreso al hogar temporal.
- **MAN:** el animal adoptado en CP-15 ya no aparece en la lista; si se fuerza la llamada, la RPC responde con su mensaje de error.

### CP-18 · Registro correcto de un gasto — MAN
- **Pasos:** gasto de $30.000 con dos asignaciones de $10.000.
- **Esperado:** el detalle muestra $20.000 asignados y $10.000 disponibles.

### CP-19 · Rechazo de montos inválidos — AUT · Correcto
- Se rechazan `0`, `-5`, `12,5` y `abc`. Asignaciones que superan el monto del gasto, animal repetido y montos menores que lo ya asignado al editar también se rechazan.

### CP-20 · Reportes e indicadores — AUT + MAN
- **AUT:** «Excepciones» comprueba los cinco criterios con datos simulados.
- **MAN:** después de CP-09, CP-15 y CP-18, el panel y el resumen deben reflejar los nuevos registros. El detalle debe filtrar por estado y especie.

### CP-21 · Restricción mediante RLS — SB + AUT · Correcto
Peticiones con la clave publicable y sin sesión:

| Operación | Resultado obtenido |
|---|---|
| `SELECT` en `animal`, `adoptante`, `estado` | `[]` (RLS) |
| `INSERT` en `adoptante` | HTTP 401, `42501` |
| `DELETE` en `gasto` | `42501` |
| RPC `registrar_animal` y `registrar_adopcion` | `42501` (permiso denegado sobre la función) |
| Listado del bucket `fotos-animales` | `[]` |

**AUT:** el Worker no entrega claves `service_role` ni secretas en `/js/config/env.js`.

### CP-22 · Errores de conexión — AUT + MAN
- **AUT:** un error de red se traduce a «No fue posible conectar con el servicio…»; los códigos `23505`, `23514`, `23503` y `42501` tienen mensajes propios.
- **MAN:** con DevTools en «Offline», guardar un formulario debe mostrar el error y reactivar el botón. Las vistas deben ofrecer «Reintentar».

### CP-23 · Tamaños de pantalla — LOC · Correcto
- A 375 px de ancho no hay desplazamiento horizontal en el área pública, el inicio de sesión ni el formulario de animal; las tablas se desplazan dentro de su contenedor. En escritorio, las grillas se distribuyen en columnas.

## Verificación en el sitio publicado (01-12-2026)

Sitio: <https://prototipo-academico-amor-cuatro-patas.amordepatitas4.workers.dev/>

| Verificación | Resultado obtenido |
|---|---|
| `GET /api/health` | `{"configured":true,"environment":"integration"}` (secretos y `APP_ORIGIN` configurados) |
| `GET /js/config/env.js` | URL del proyecto académico y clave publicable |
| Página principal | Versión de la semana 6 (`js/app.js`) con encabezado `Content-Security-Policy` |
| `#/login` | Formulario de acceso sin errores en la consola |
| `POST /api/create` (monto 1.000) | Transbank aceptó la transacción: el Worker devolvió «Continuar a Webpay» |
| Pago completo en Webpay | Informado como correcto por la responsable, después de corregir la llave `TBK_API_KEY` (el primer intento devolvió HTTP 401) |

## Registros de prueba

Usar solo datos ficticios identificados con «Prueba QA». La interfaz no elimina registros, por lo que estos datos permanecen en la base académica.
