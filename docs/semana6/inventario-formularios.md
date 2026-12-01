# Inventario de formularios implementados (semana 6)

| # | Formulario | Ruta | Campos (obligatorios con *) | Procesamiento | Tablas / RPC |
|---|---|---|---|---|---|
| F1 | Inicio de sesión | `#/login` | Correo*, contraseña* (mostrar/ocultar) | `signInWithPassword` + verificación de usuaria activa | Supabase Auth · `usuario` |
| F2 | Registro de animal | `#/admin/animales/nuevo` | Nombre, especie*, sexo*, rango etario, tamaño, fecha de nacimiento, fecha de rescate*, lugar, microchip, Registro Nacional, esterilización, características, personalidad, historia, observaciones, fotografía | RPC: crea la ficha con estado «Rescatado» y su historial; luego sube la foto opcional | `registrar_animal` · `animal` · `historial_estado` · Storage `fotos-animales` |
| F3 | Edición de animal | `#/admin/animales/:id/editar` | Mismos datos descriptivos (el estado es de solo lectura) | UPDATE solo de las columnas descriptivas autorizadas por `GRANT UPDATE` | `animal` |
| F4 | Registro y edición de atención sanitaria | `#/admin/atenciones/nueva`, `#/admin/atenciones/:id/editar` | Animal*, tipo*, fecha*, veterinario, próximo control, tratamiento, medicamentos, observaciones | INSERT / UPDATE | `atencion_sanitaria` |
| F5 | Registro y edición de adoptante | `#/admin/adoptantes/nuevo`, `#/admin/adoptantes/:id/editar` | Nombre*, RUT*, edad, ocupación, teléfono, correo, dirección, observaciones | INSERT / UPDATE con RUT normalizado | `adoptante` (`uq_adoptante_rut`, `chk_adoptante_edad`) |
| F6 | Registro de adopción | `#/admin/adopciones/nueva` | Animal* (solo elegibles), adoptante*, fecha*, observaciones | Confirmación + RPC transaccional | `registrar_adopcion` · `adopcion` · `animal` · `historial_estado` · `permanencia_animal_hogar` |
| F7 | Registro de gasto | `#/admin/gastos/nuevo` | Fecha*, categoría*, monto*, descripción*, observaciones, filas de asignación (animal y monto) | INSERT del gasto + RPC por cada asignación | `gasto` · `asignar_gasto_animal` · `animal_gasto` |
| F8 | Edición de gasto | `#/admin/gastos/:id/editar` | Fecha*, categoría*, monto* (≥ lo asignado), descripción*, observaciones | UPDATE | `gasto` |
| F9 | Asignación de gasto a un animal | `#/admin/gastos/:id` | Animal*, monto* | RPC con bloqueo del gasto | `asignar_gasto_animal` |
| F10 | Carrito y pago (semana 5) | `#/carrito` | Correo ficticio* | POST `/api/create` → Webpay Plus | Worker · Transbank (integración) |

## Formularios de búsqueda y filtros (entrada para consultas)

| Vista | Controles |
|---|---|
| Animales | Búsqueda por nombre o microchip, estado y especie |
| Atenciones | Animal |
| Adoptantes | Búsqueda por nombre o RUT |
| Adopciones | Estado de la adopción |
| Gastos | Categoría y rango de fechas |
| Reportes | Tipo de reporte; en el detalle, estado y especie |

## Fuera del alcance (no implementados)

Registro público, invitaciones, administración de usuarias, hogares temporales, seguimientos, devoluciones, proyectos de esterilización y gestión documental. La base conserva sus tablas, pero no tienen interfaz en este prototipo.
