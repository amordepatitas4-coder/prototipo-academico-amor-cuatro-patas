# Base de datos del prototipo académico

Scripts para recrear la base de datos del Sistema Web de Gestión de Rescate y Adopción Animal en un proyecto Supabase **nuevo e independiente** del sistema de la Fundación. Solo contienen estructura y datos ficticios: no incluyen registros reales, usuarias, credenciales ni la integración con Google Drive.

## Orden de ejecución (SQL Editor)

Ejecutar cada script en una consulta nueva, en este orden:

| Script | Contenido |
|---|---|
| `01_estructura_tablas.sql` | 30 tablas, identidades, PK, FK, UNIQUE, CHECK, índices y RLS habilitado |
| `02_funciones_reglas_negocio.sql` | 18 funciones PostgreSQL (RPC y reglas de negocio) |
| `03_triggers.sql` | Trigger que crea el perfil en `public.usuario` al crear una cuenta en Auth |
| `04_politicas_rls_permisos.sql` | Políticas RLS, permisos por tabla, columna y función, y bucket `fotos-animales` |
| `05_datos_catalogos.sql` | Catálogos iniciales (ejecutar una sola vez) |
| `06_datos_ficticios_prueba.sql` | Registros ficticios «Prueba QA» (ejecutar una sola vez) |
| `07_verificacion.sql` | Comprobaciones de solo lectura: todo debe salir `OK` |

Los scripts 01 a 05 se obtuvieron de `supabase/schema.sql`, `supabase/infrastructure.sql` y `supabase/seed.sql` del sistema original, conservando los nombres de tablas, columnas, funciones y restricciones. El script 04 agrega al inicio las revocaciones de permisos que un proyecto Supabase nuevo necesita para respetar las restricciones originales de escritura.

## Configuración manual en Supabase

1. **Authentication → Sign In / Providers:** dejar habilitado Email y desactivar «Allow new users to sign up».
2. **Authentication → Users → Add user → Create new user:** crear la primera usuaria con un correo ficticio y marcar «Auto Confirm User». El trigger crea su perfil activo. Para cambiar el nombre visible:
   ```sql
   UPDATE public.usuario SET nombre = 'Usuaria Prueba QA'
   WHERE id_usuario = (SELECT id FROM auth.users WHERE email = 'usuaria.qa@example.com');
   ```
3. **Authentication → URL Configuration:** configurar la Site URL y las Redirect URLs del prototipo cuando se conecte el frontend.
4. **Claves:** el frontend usa solo la URL del proyecto y la clave anon/publishable. La clave `service_role` nunca va en el frontend.
5. Ejecutar `07_verificacion.sql`. La comprobación de perfiles de usuaria queda en `REVISAR` hasta crear la primera usuaria.

## Funciones no disponibles en el prototipo

Sin Google Drive ni Edge Functions no están disponibles: invitar usuarias desde el sistema (se crean desde el panel de Supabase), crear carpetas en Drive (el registro de animales funciona y solo muestra un aviso) y subir o abrir documentos.
