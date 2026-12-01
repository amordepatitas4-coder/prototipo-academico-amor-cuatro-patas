# Limitaciones y funcionalidades pendientes

## Pruebas pendientes

- La responsable del prototipo informó haber probado manualmente las funcionalidades principales en el sitio publicado y que el pago con Webpay se completó. Los resultados individuales de cada caso con sesión iniciada no quedaron registrados en este documento; los casos que aparecen «Pendiente» en [casos-de-prueba.md](casos-de-prueba.md) deben registrarse con su resultado al repetirlos.
- El pago rechazado (CP-04) no tiene un resultado registrado.

## Limitaciones de la base de datos

- **Monto de un gasto menor que lo asignado:** la base permite reducir `gasto.monto` por debajo de la suma ya asignada a animales. La interfaz lo impide al editar (`validateExpenseInput` con el mínimo asignado), pero un cliente que use la API directamente podría hacerlo. Corregirlo requiere un trigger o una RPC de edición; no se modificó la base sin aprobación.
- **Elegibilidad para adopción:** `registrar_adopcion` rechaza animales adoptados o con adopción vigente, pero no exige el estado «Disponible para adopción». La interfaz advierte cuando el estado es otro y pide confirmación; la decisión final queda en la usuaria.
- **Sin registro de autoría:** las tablas no guardan qué usuaria creó o modificó cada registro; solo `historial_estado` conserva la secuencia de estados del animal.
- **Sin eliminación:** la base no otorga `DELETE` sobre las tablas (solo sobre la fotografía en Storage, para reemplazarla) y las FK de las tablas principales usan `RESTRICT`. Los registros de prueba quedan almacenados; los errores se corrigen editando.

## Funcionalidades fuera del alcance

- Hogares temporales, seguimientos y devoluciones: las tablas existen, pero no tienen interfaz. Por eso la excepción «adopción sin seguimiento» solo se resuelve registrando seguimientos fuera del prototipo.
- Proyectos de esterilización, gestión documental, Google Drive y Edge Functions.
- Administración de usuarias, invitaciones y registro público.
- Pagos reales: Webpay opera solo en integración.

## Limitaciones de la interfaz

- La fotografía del animal se puede reemplazar, pero no quitar.
- Los listados cargan los registros y filtran en el navegador; es adecuado para el volumen del prototipo, pero no para miles de registros (requeriría paginación en el servidor).
- Los reportes se imprimen o se guardan en PDF con el diálogo de impresión del navegador; no se exportan a Excel.
- No hay notificaciones de controles vencidos: se consultan en el panel y en el reporte de excepciones.

## Configuración

- `APP_ORIGIN` en `wrangler.toml` apunta a `https://prototipo-academico-amor-cuatro-patas.amordepatitas4.workers.dev`. Si el Worker cambia de nombre o de cuenta, debe actualizarse con la nueva dirección exacta.
- La URL y la clave publicable de Supabase están en `wrangler.toml`. Son públicas por diseño (la seguridad depende de RLS), pero si se cambia de proyecto deben actualizarse ahí.
- `TBK_API_KEY` y `ORDER_SIGNING_SECRET` deben cargarse con `wrangler secret put`; nunca en archivos versionados.
