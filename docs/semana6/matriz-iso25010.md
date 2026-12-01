# Matriz de aplicación de ISO/IEC 25010:2023

El prototipo aplica criterios del modelo de calidad de producto de la norma ISO/IEC 25010:2023 como guía de diseño y verificación. **No está certificado** bajo la norma; cada fila indica la evidencia verificable que existe hoy.

| Característica | Subcaracterísticas consideradas | Aplicación en el prototipo | Evidencia |
|---|---|---|---|
| Adecuación funcional | Completitud, corrección, pertinencia | Formularios de animales, atenciones, adoptantes, adopciones y gastos; panel y tres reportes. Los procesos completos (registro de animal, adopción, asignación de gasto) se ejecutan en RPC transaccionales | [inventario-formularios.md](inventario-formularios.md); casos CP-09 a CP-20 |
| Eficiencia de desempeño | Comportamiento temporal, uso de recursos | Columnas explícitas en las consultas, conteos con `head: true`, catálogos en caché durante la sesión, fotografías reducidas a WebP antes de subirlas, sin frameworks ni compilación | `services/*.js`, `core/images.js` |
| Compatibilidad | Coexistencia, interoperabilidad | Contratos de Supabase (PostgREST y RPC con todos sus parámetros) y de Webpay Plus; el Worker aísla la integración de pagos | `services/`, `src/webpay.js`; prueba automática del Worker |
| Capacidad de interacción | Reconocibilidad, aprendizaje, operabilidad, protección ante errores, inclusividad, accesibilidad | Formularios por secciones, etiquetas, ayudas, validación junto al campo, foco al primer error, confirmación de adopción, estados de carga, enlace para saltar al contenido, foco visible, `aria-*` | [matriz-entradas-controles.md](matriz-entradas-controles.md) §4; CP-10, CP-13, CP-19, CP-23 |
| Fiabilidad | Ausencia de fallos, disponibilidad, tolerancia a fallos, recuperabilidad | Transacciones en la base; prevención de doble envío; si la fotografía falla, el animal queda registrado y se informa; errores de red con mensaje y botón «Reintentar»; sesión que se renueva | `core/forms.js`, `core/errors.js`; CP-22 |
| Seguridad | Confidencialidad, integridad, autenticidad, resistencia; responsabilidad parcial (ver limitaciones) | Supabase Auth, verificación de usuaria activa, RLS en todas las tablas, permisos por columna, CSP sin `unsafe-inline`, plantillas que escapan HTML, secretos solo en el Worker, firma HMAC de órdenes y comprobantes, rechazo de claves secretas en la configuración pública, trazabilidad de los cambios de estado del animal (`historial_estado`) | CP-07, CP-21; prueba automática «Worker: entrega solo una clave pública» |
| Mantenibilidad | Modularidad, reusabilidad, analizabilidad, modificabilidad, capacidad de prueba | Capas separadas, un servicio por entidad, reglas de validación puras en `rules.js` con pruebas `node:test`, componentes reutilizables (`ui`, `fields`, `badges`) | [arquitectura.md](../arquitectura.md); `npm test` (13 pruebas) |
| Flexibilidad | Adaptabilidad, escalabilidad, instalabilidad, reemplazabilidad | Diseño adaptable (375 px en adelante), configuración por variables de `wrangler.toml`, despliegue con un comando, servidor local sin dependencias | README; CP-23 |
| Seguridad operacional (safety) | Restricción operacional, identificación de riesgos, protección ante fallos, advertencias | Ver la tabla siguiente | — |

## Riesgos de seguridad operacional (safety)

El prototipo no controla equipos ni procesos físicos, pero sus datos orientan decisiones sobre el bienestar de los animales y sobre la entrega en adopción. Se identifican estos riesgos:

| Riesgo | Consecuencia posible | Mitigación aplicada | Riesgo residual |
|---|---|---|---|
| Un control sanitario vencido pasa inadvertido | Un animal no recibe su vacuna o tratamiento a tiempo | Reporte de excepciones «control vencido sin atención posterior» y alerta en el panel | Depende de que la usuaria revise el panel; no hay notificaciones |
| Entregar en adopción un animal que no está en condiciones | Riesgo para el animal o la familia | Solo se ofrecen animales elegibles; aviso si el estado no es «Disponible para adopción»; confirmación previa; la RPC valida estados y fechas | La RPC no exige «Disponible»: la decisión final es de la usuaria (ver limitaciones) |
| Adopción duplicada del mismo animal | Dos familias reciben el mismo animal | Índice único parcial `uq_adopcion_animal_activa` y bloqueo del botón durante el envío | Bajo |
| Animal sin atenciones registradas tras el rescate | Problema de salud sin seguimiento | Excepción «rescatado o en tratamiento sin atenciones por más de 15 días» | Depende del registro oportuno |
| Animal disponible sin microchip o con esterilización desconocida | Incumplimiento de la Ley 21.020 o adopción sin esterilizar | Excepciones específicas en el reporte | Bajo |
| Adopción sin seguimiento | No se detecta un problema de bienestar tras la entrega | Excepción «adopción vigente sin seguimiento por más de 30 días» | El registro de seguimientos está fuera del alcance de la interfaz |
| Datos alterados por personas no autorizadas | Decisiones basadas en información falsa | Auth, RLS y permisos; sin eliminación desde la interfaz | Bajo |
| Pago de prueba confundido con uno real | Expectativa errónea de un aporte | Banda «Ambiente de prueba» y Webpay en modo integración | Bajo |
