-- ========================================================================
-- PROTOTIPO ACADÉMICO · Taller de Diseño de Sistemas
-- Base de datos del Sistema Web de Gestión de Rescate y Adopción Animal
-- Script 07: Verificación de la instalación (solo lectura)
-- ========================================================================
-- No modifica datos. Devuelve una fila por comprobación con el valor
-- esperado, el obtenido y el resultado (OK / REVISAR).
-- Ejecutar después de los scripts 01 a 06.
-- ========================================================================

WITH
t AS (SELECT c.oid, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r'),
con AS (SELECT co.* FROM pg_constraint co JOIN t ON t.oid = co.conrelid),
fn AS (SELECT p.oid, p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public' AND p.prokind = 'f'),
abierto AS (SELECT id_animal, count(*) AS n, max(id_estado) AS id_estado
            FROM public.historial_estado WHERE fecha_fin IS NULL GROUP BY id_animal),
checks(orden, verificacion, esperado, obtenido) AS (
    -- Estructura
    SELECT 1, 'Tablas en public', '30', (SELECT count(*) FROM t)::text
    UNION ALL SELECT 2, 'Claves primarias', '30', (SELECT count(*) FROM con WHERE contype = 'p')::text
    UNION ALL SELECT 3, 'Claves foráneas (incluida auth.users)', '35', (SELECT count(*) FROM con WHERE contype = 'f')::text
    UNION ALL SELECT 4, 'Restricciones UNIQUE', '21', (SELECT count(*) FROM con WHERE contype = 'u')::text
    UNION ALL SELECT 5, 'Restricciones CHECK', '21', (SELECT count(*) FROM con WHERE contype = 'c')::text
    UNION ALL SELECT 6, 'Índices explícitos (sin PK ni UNIQUE)', '40',
        (SELECT count(*) FROM pg_index i JOIN t ON t.oid = i.indrelid
         WHERE NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conindid = i.indexrelid))::text
    UNION ALL SELECT 7, 'Columnas IDENTITY', '29',
        (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' AND is_identity = 'YES')::text
    -- Funciones y trigger
    UNION ALL SELECT 10, 'Funciones en public', '18', (SELECT count(*) FROM fn)::text
    UNION ALL SELECT 11, 'Trigger trg_crear_usuario_publico en auth.users', '1',
        (SELECT count(*) FROM pg_trigger WHERE tgname = 'trg_crear_usuario_publico'
           AND tgrelid = 'auth.users'::regclass AND NOT tgisinternal)::text
    -- Seguridad
    UNION ALL SELECT 20, 'Tablas con RLS habilitado', '30', (SELECT count(*) FROM pg_class WHERE oid IN (SELECT oid FROM t) AND relrowsecurity)::text
    UNION ALL SELECT 21, 'Políticas RLS en public', '88', (SELECT count(*) FROM pg_policies WHERE schemaname = 'public')::text
    UNION ALL SELECT 22, 'Políticas DELETE en public', '0', (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND cmd = 'DELETE')::text
    UNION ALL SELECT 23, 'Escritura directa de anon en tablas', '0',
        (SELECT count(*) FROM t, unnest(ARRAY['INSERT','UPDATE','DELETE']) p WHERE has_table_privilege('anon', t.oid, p))::text
    UNION ALL SELECT 24, 'DELETE de authenticated en tablas', '0',
        (SELECT count(*) FROM t WHERE has_table_privilege('authenticated', t.oid, 'DELETE'))::text
    UNION ALL SELECT 25, 'authenticated puede INSERT en historial_estado', 'false',
        has_table_privilege('authenticated', 'public.historial_estado', 'INSERT')::text
    UNION ALL SELECT 26, 'authenticated puede UPDATE animal.id_estado_actual', 'false',
        has_column_privilege('authenticated', 'public.animal', 'id_estado_actual', 'UPDATE')::text
    UNION ALL SELECT 27, 'authenticated puede UPDATE animal.nombre', 'true',
        has_column_privilege('authenticated', 'public.animal', 'nombre', 'UPDATE')::text
    UNION ALL SELECT 28, 'Funciones ejecutables por anon', '0',
        (SELECT count(*) FROM fn WHERE has_function_privilege('anon', fn.oid, 'EXECUTE'))::text
    UNION ALL SELECT 29, 'Funciones ejecutables por authenticated', '16',
        (SELECT count(*) FROM fn WHERE has_function_privilege('authenticated', fn.oid, 'EXECUTE'))::text
    UNION ALL SELECT 30, 'authenticated puede ejecutar _cambiar_estado_animal', 'false',
        (SELECT bool_or(has_function_privilege('authenticated', fn.oid, 'EXECUTE')) FROM fn WHERE proname = '_cambiar_estado_animal')::text
    UNION ALL SELECT 31, 'supabase_auth_admin puede ejecutar crear_usuario_publico', 'true',
        (SELECT bool_or(has_function_privilege('supabase_auth_admin', fn.oid, 'EXECUTE')) FROM fn WHERE proname = 'crear_usuario_publico')::text
    UNION ALL SELECT 32, 'Bucket privado fotos-animales', 'privado',
        coalesce((SELECT CASE WHEN public THEN 'público' ELSE 'privado' END FROM storage.buckets WHERE id = 'fotos-animales'), 'no existe')
    UNION ALL SELECT 33, 'Políticas de Storage para fotos-animales', '4',
        (SELECT count(*) FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname LIKE '%fotos animales%')::text
    -- Catálogos (script 05)
    UNION ALL SELECT 40, 'Catálogo estado', '5', (SELECT count(*) FROM public.estado)::text
    UNION ALL SELECT 41, 'Catálogo especie', '2', (SELECT count(*) FROM public.especie)::text
    UNION ALL SELECT 42, 'Catálogo rango_etario', '4', (SELECT count(*) FROM public.rango_etario)::text
    UNION ALL SELECT 43, 'Catálogo tipo_atencion_sanitaria', '8', (SELECT count(*) FROM public.tipo_atencion_sanitaria)::text
    UNION ALL SELECT 44, 'Catálogo estado_adopcion', '3', (SELECT count(*) FROM public.estado_adopcion)::text
    UNION ALL SELECT 45, 'Catálogo categoria_gasto', '6', (SELECT count(*) FROM public.categoria_gasto)::text
    UNION ALL SELECT 46, 'Catálogo estado_proyecto', '5', (SELECT count(*) FROM public.estado_proyecto)::text
    UNION ALL SELECT 47, 'Catálogo categoria_archivo', '7', (SELECT count(*) FROM public.categoria_archivo)::text
    -- Datos ficticios (script 06) y coherencia
    UNION ALL SELECT 50, 'Animales ficticios', '5', (SELECT count(*) FROM public.animal WHERE nombre LIKE '%Prueba QA')::text
    UNION ALL SELECT 51, 'Animales sin exactamente un historial abierto', '0',
        (SELECT count(*) FROM public.animal a LEFT JOIN abierto h ON h.id_animal = a.id_animal WHERE coalesce(h.n, 0) <> 1)::text
    UNION ALL SELECT 52, 'Estado actual distinto del historial abierto', '0',
        (SELECT count(*) FROM public.animal a JOIN abierto h ON h.id_animal = a.id_animal WHERE a.id_estado_actual <> h.id_estado)::text
    UNION ALL SELECT 53, '«En hogar temporal» sin permanencia activa (o al revés)', '0',
        (SELECT count(*) FROM public.animal a JOIN public.estado e ON e.id_estado = a.id_estado_actual
         WHERE (e.nombre_estado = 'En hogar temporal') <> EXISTS (SELECT 1 FROM public.permanencia_animal_hogar p
                                                                  WHERE p.id_animal = a.id_animal AND p.fecha_salida IS NULL))::text
    UNION ALL SELECT 54, '«Adoptado» sin adopción activa (o al revés)', '0',
        (SELECT count(*) FROM public.animal a JOIN public.estado e ON e.id_estado = a.id_estado_actual
         WHERE (e.nombre_estado = 'Adoptado') <> EXISTS (SELECT 1 FROM public.adopcion d
                                                         WHERE d.id_animal = a.id_animal AND d.fecha_finalizacion IS NULL))::text
    UNION ALL SELECT 55, 'Gastos con más asignado que su monto', '0',
        (SELECT count(*) FROM public.gasto g WHERE g.monto < (SELECT coalesce(sum(monto_asignado), 0) FROM public.animal_gasto ag WHERE ag.id_gasto = g.id_gasto))::text
    UNION ALL SELECT 56, 'Perfiles de usuaria (creados desde Supabase Auth)', '≥ 1', (SELECT count(*) FROM public.usuario)::text
)
SELECT verificacion, esperado, obtenido,
       CASE WHEN esperado = obtenido OR (esperado = '≥ 1' AND obtenido::int >= 1) THEN 'OK' ELSE 'REVISAR' END AS resultado
FROM checks
ORDER BY orden;
