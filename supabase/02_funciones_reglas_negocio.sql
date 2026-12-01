-- ========================================================================
-- PROTOTIPO ACADÉMICO · Taller de Diseño de Sistemas
-- Base de datos del Sistema Web de Gestión de Rescate y Adopción Animal
-- Script 02: Funciones PostgreSQL (RPC) y reglas de negocio
-- ========================================================================
-- Origen: supabase/schema.sql del repositorio (backend v1.1 con los scripts de seguridad 01 a 14).
-- Contenido: 18 funciones (15 RPC, 1 interna, 1 de apoyo y 1 de trigger).
-- Requiere el script 01: las funciones usan las tablas y catálogos creados allí.
-- Los permisos de ejecución (REVOKE/GRANT) se aplican en el script 04.
-- ========================================================================

BEGIN;

-- Función interna (prefijo "_"): cierra el historial vigente y abre uno nuevo. No se expone al
-- navegador; la usan las RPC de procesos (hogar, adopción, devolución) y cambiar_estado_animal.
CREATE OR REPLACE FUNCTION "public"."_cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text" DEFAULT NULL::"text", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_estado_actual BIGINT;
    v_id_historial_actual BIGINT;
BEGIN

    -- 1. Obtener el estado actual del animal.
    SELECT id_estado_actual
    INTO v_id_estado_actual
    FROM public.animal
    WHERE id_animal = p_id_animal
      AND activo = TRUE
    FOR UPDATE;

    IF v_id_estado_actual IS NULL THEN
        RAISE EXCEPTION 'El animal no existe o se encuentra inactivo.';
    END IF;


    -- 2. Verificar que el nuevo estado exista y esté activo.
    IF NOT EXISTS (
        SELECT 1
        FROM public.estado
        WHERE id_estado = p_id_nuevo_estado
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION 'El estado solicitado no existe o se encuentra inactivo.';
    END IF;


    -- 3. No tiene sentido cambiar al mismo estado.
    IF v_id_estado_actual = p_id_nuevo_estado THEN
        RAISE EXCEPTION 'El animal ya se encuentra en el estado solicitado.';
    END IF;


    -- 4. Localizar el historial actualmente abierto.
    SELECT id_historial_estado
    INTO v_id_historial_actual
    FROM public.historial_estado
    WHERE id_animal = p_id_animal
      AND fecha_fin IS NULL
    FOR UPDATE;

    IF v_id_historial_actual IS NULL THEN
        RAISE EXCEPTION
            'El animal no posee un historial de estado abierto.';
    END IF;


    -- 5. Cerrar el historial anterior.
    UPDATE public.historial_estado
    SET fecha_fin = CURRENT_TIMESTAMP
    WHERE id_historial_estado = v_id_historial_actual;


    -- 6. Crear el nuevo historial.
    INSERT INTO public.historial_estado (
        id_animal,
        id_estado,
        fecha_inicio,
        motivo_cambio,
        observaciones
    )
    VALUES (
        p_id_animal,
        p_id_nuevo_estado,
        CURRENT_TIMESTAMP,
        p_motivo_cambio,
        p_observaciones
    );


    -- 7. Actualizar el estado actual de la ficha.
    UPDATE public.animal
    SET id_estado_actual = p_id_nuevo_estado
    WHERE id_animal = p_id_animal;

END;
$$;

-- RPC de administración de usuarias: reactiva una cuenta (activo = true).
CREATE OR REPLACE FUNCTION "public"."activar_usuario"("p_id_usuario" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN

    -- Verificar usuario autenticado y activo.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION
            'Usuario no autorizado o inactivo.';
    END IF;


    -- Verificar existencia.
    IF NOT EXISTS (
        SELECT 1
        FROM public.usuario
        WHERE id_usuario = p_id_usuario
    ) THEN
        RAISE EXCEPTION
            'El usuario indicado no existe.';
    END IF;


    -- Reactivar usuario.
    UPDATE public.usuario
    SET activo = TRUE
    WHERE id_usuario = p_id_usuario;

END;
$$;

-- RPC: la usuaria cambia solo su propio nombre (auth.uid()); public.usuario no tiene UPDATE directo.
CREATE OR REPLACE FUNCTION "public".actualizar_mi_nombre(p_nombre text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
    v_nombre text := regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g');
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    IF char_length(v_nombre) < 2 THEN
        RAISE EXCEPTION 'El nombre debe tener al menos 2 caracteres.';
    END IF;

    IF char_length(v_nombre) > 150 THEN
        RAISE EXCEPTION 'El nombre no puede superar los 150 caracteres.';
    END IF;

    UPDATE public.usuario
    SET nombre = v_nombre
    WHERE id_usuario = auth.uid();
END;
$$;

COMMENT ON FUNCTION "public"."actualizar_mi_nombre"("p_nombre" "text") IS 'La usuaria activa actualiza solo su propio nombre en public.usuario.';

-- RPC: asigna parte de un gasto a un animal validando que la suma no supere el total (RN-57).
CREATE OR REPLACE FUNCTION "public"."asignar_gasto_animal"("p_id_gasto" bigint, "p_id_animal" bigint, "p_monto_asignado" bigint) RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
DECLARE
    v_monto_gasto BIGINT;
    v_total_asignado BIGINT;
    v_id_animal_gasto BIGINT;
BEGIN

    -- Verificar usuario autenticado y activo.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;


    -- El monto asignado debe ser positivo.
    IF p_monto_asignado <= 0 THEN
        RAISE EXCEPTION
            'El monto asignado debe ser mayor que cero.';
    END IF;


    -- Obtener y bloquear el gasto durante la operación.
    SELECT monto
    INTO v_monto_gasto
    FROM public.gasto
    WHERE id_gasto = p_id_gasto
    FOR UPDATE;


    IF v_monto_gasto IS NULL THEN
        RAISE EXCEPTION
            'El gasto indicado no existe.';
    END IF;


    -- Verificar que el animal exista y esté activo.
    IF NOT EXISTS (
        SELECT 1
        FROM public.animal
        WHERE id_animal = p_id_animal
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION
            'El animal no existe o se encuentra inactivo.';
    END IF;


    -- Un mismo gasto no debe asignarse dos veces
    -- al mismo animal.
    IF EXISTS (
        SELECT 1
        FROM public.animal_gasto
        WHERE id_gasto = p_id_gasto
          AND id_animal = p_id_animal
    ) THEN
        RAISE EXCEPTION
            'El gasto ya posee una asignación para este animal.';
    END IF;


    -- Calcular cuánto del gasto ya se encuentra asignado.
    SELECT COALESCE(SUM(monto_asignado), 0)
    INTO v_total_asignado
    FROM public.animal_gasto
    WHERE id_gasto = p_id_gasto;


    -- RN-57:
    -- Las asignaciones no pueden superar el gasto total.
    IF v_total_asignado + p_monto_asignado > v_monto_gasto THEN
        RAISE EXCEPTION
            'La asignación supera el monto total del gasto. Disponible: $%',
            v_monto_gasto - v_total_asignado;
    END IF;


    -- Crear asociación gasto-animal.
    INSERT INTO public.animal_gasto (
        id_animal,
        id_gasto,
        monto_asignado
    )
    VALUES (
        p_id_animal,
        p_id_gasto,
        p_monto_asignado
    )
    RETURNING id_animal_gasto
    INTO v_id_animal_gasto;


    RETURN v_id_animal_gasto;

END;
$_$;

-- RPC de cambio manual de estado. Rechaza estados reservados a procesos y animales con
-- permanencia o adopción activa (refuerzo del script de seguridad 03).
CREATE OR REPLACE FUNCTION "public"."cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text" DEFAULT NULL::"text", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_nombre_nuevo_estado VARCHAR(50);
BEGIN

    -- 1. Solo una usuaria autenticada y activa
    --    puede ejecutar esta operación.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;


    -- 2. Obtener el nombre del estado solicitado.
    SELECT nombre_estado
    INTO v_nombre_nuevo_estado
    FROM public.estado
    WHERE id_estado = p_id_nuevo_estado
      AND activo = TRUE;

    IF v_nombre_nuevo_estado IS NULL THEN
        RAISE EXCEPTION
            'El estado solicitado no existe o se encuentra inactivo.';
    END IF;


    -- 3. Estos estados dependen de procesos específicos.
    IF v_nombre_nuevo_estado IN (
        'En hogar temporal',
        'Adoptado'
    ) THEN
        RAISE EXCEPTION
            'El estado % no puede asignarse manualmente.',
            v_nombre_nuevo_estado;
    END IF;


    -- 4. Bloquear el animal para serializar operaciones
    --    concurrentes sobre su situación.
    PERFORM 1
    FROM public.animal
    WHERE id_animal = p_id_animal
    FOR UPDATE;


    -- 5. Un cambio manual no puede dejar procesos abiertos:
    --    la salida de un hogar temporal o de una adopción
    --    se registra mediante su propio proceso.
    IF EXISTS (
        SELECT 1
        FROM public.permanencia_animal_hogar
        WHERE id_animal = p_id_animal
          AND fecha_salida IS NULL
    ) THEN
        RAISE EXCEPTION
            'El animal tiene un hogar temporal activo. Para cambiar su situación debe finalizarse la permanencia.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.adopcion
        WHERE id_animal = p_id_animal
          AND fecha_finalizacion IS NULL
    ) THEN
        RAISE EXCEPTION
            'El animal tiene una adopción activa. Para cambiar su situación debe registrarse la devolución.';
    END IF;


    -- 6. Ejecutar el cambio mediante la función interna.
    PERFORM public._cambiar_estado_animal(
        p_id_animal,
        p_id_nuevo_estado,
        p_motivo_cambio,
        p_observaciones
    );

END;
$$;

-- RPC: cierra la permanencia actual y abre otra en el nuevo hogar, en una sola transacción.
CREATE OR REPLACE FUNCTION "public"."cambiar_hogar_temporal"("p_id_animal" bigint, "p_id_nuevo_hogar" bigint, "p_fecha_cambio" "date", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_permanencia_actual BIGINT;
    v_id_hogar_actual BIGINT;
    v_fecha_ingreso DATE;
    v_id_nueva_permanencia BIGINT;
    v_nombre_estado_actual VARCHAR(50);
BEGIN

    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    -- Buscar la permanencia activa.
    SELECT
        id_permanencia,
        id_hogar,
        fecha_ingreso
    INTO
        v_id_permanencia_actual,
        v_id_hogar_actual,
        v_fecha_ingreso
    FROM public.permanencia_animal_hogar
    WHERE id_animal = p_id_animal
      AND fecha_salida IS NULL
    FOR UPDATE;

    IF v_id_permanencia_actual IS NULL THEN
        RAISE EXCEPTION 'El animal no posee un hogar temporal activo.';
    END IF;

    -- Verificar que realmente esté en estado "En hogar temporal".
    SELECT e.nombre_estado
    INTO v_nombre_estado_actual
    FROM public.animal a
    JOIN public.estado e
        ON e.id_estado = a.id_estado_actual
    WHERE a.id_animal = p_id_animal
      AND a.activo = TRUE;

    IF v_nombre_estado_actual IS DISTINCT FROM 'En hogar temporal' THEN
        RAISE EXCEPTION
            'El estado actual del animal no corresponde a En hogar temporal.';
    END IF;

    -- Validar nuevo hogar.
    IF NOT EXISTS (
        SELECT 1
        FROM public.hogar_temporal
        WHERE id_hogar = p_id_nuevo_hogar
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION 'El nuevo hogar temporal no existe o se encuentra inactivo.';
    END IF;

    -- No tiene sentido cambiar al mismo hogar.
    IF v_id_hogar_actual = p_id_nuevo_hogar THEN
        RAISE EXCEPTION 'El animal ya se encuentra en el hogar temporal seleccionado.';
    END IF;

    -- Validar fecha.
    IF p_fecha_cambio < v_fecha_ingreso THEN
        RAISE EXCEPTION
            'La fecha de cambio no puede ser anterior al ingreso al hogar actual.';
    END IF;

    -- Cerrar permanencia anterior.
    UPDATE public.permanencia_animal_hogar
    SET fecha_salida = p_fecha_cambio
    WHERE id_permanencia = v_id_permanencia_actual;

    -- Crear nueva permanencia.
    INSERT INTO public.permanencia_animal_hogar (
        id_animal,
        id_hogar,
        fecha_ingreso,
        observaciones
    )
    VALUES (
        p_id_animal,
        p_id_nuevo_hogar,
        p_fecha_cambio,
        p_observaciones
    )
    RETURNING id_permanencia INTO v_id_nueva_permanencia;

    RETURN v_id_nueva_permanencia;

END;
$$;

-- Trigger sobre auth.users (ver infrastructure.sql): crea el perfil en public.usuario al invitar
-- a una usuaria. El correo NO se copia: se lee siempre desde Supabase Auth.
CREATE OR REPLACE FUNCTION "public"."crear_usuario_publico"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN
    INSERT INTO public.usuario (
        id_usuario,
        nombre
    )
    VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data ->> 'nombre',
            split_part(NEW.email, '@', 1)
        )
    );

    RETURN NEW;
END;
$$;

-- RPC: desactiva una cuenta sin borrarla; impide autodesactivarse y dejar el sistema sin usuarias activas (RN-59).
CREATE OR REPLACE FUNCTION "public"."desactivar_usuario"("p_id_usuario" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_total_activos INTEGER;
BEGIN

    -- Verificar usuario autenticado y activo.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION
            'Usuario no autorizado o inactivo.';
    END IF;


    -- Verificar existencia del usuario objetivo.
    IF NOT EXISTS (
        SELECT 1
        FROM public.usuario
        WHERE id_usuario = p_id_usuario
    ) THEN
        RAISE EXCEPTION
            'El usuario indicado no existe.';
    END IF;


    -- Evitar autodesactivación.
    IF p_id_usuario = auth.uid() THEN
        RAISE EXCEPTION
            'No puede desactivar su propia cuenta.';
    END IF;


    -- Verificar que actualmente esté activo.
    IF NOT EXISTS (
        SELECT 1
        FROM public.usuario
        WHERE id_usuario = p_id_usuario
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION
            'El usuario ya se encuentra inactivo.';
    END IF;


    -- Bloquear las filas activas mientras se comprueba
    -- la cantidad de usuarios disponibles.
    PERFORM 1
    FROM public.usuario
    WHERE activo = TRUE
    FOR UPDATE;


    -- Contar usuarios activos.
    SELECT COUNT(*)
    INTO v_total_activos
    FROM public.usuario
    WHERE activo = TRUE;


    -- Nunca dejar el sistema sin usuarios activos.
    IF v_total_activos <= 1 THEN
        RAISE EXCEPTION
            'No es posible dejar el sistema sin usuarios activos.';
    END IF;


    -- Desactivar usuario.
    UPDATE public.usuario
    SET activo = FALSE
    WHERE id_usuario = p_id_usuario;

END;
$$;

-- Base de la seguridad: la usan todas las políticas RLS y las RPC. true solo si la sesión (auth.uid())
-- corresponde a un perfil con activo = true. Una cuenta desactivada pierde acceso aunque su sesión siga vigente.
CREATE OR REPLACE FUNCTION "public"."es_usuario_activo"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.usuario
        WHERE id_usuario = auth.uid()
          AND activo = TRUE
    );
$$;

-- RPC: cierra la permanencia activa y registra la nueva situación (estado) del animal.
CREATE OR REPLACE FUNCTION "public"."finalizar_hogar_temporal"("p_id_animal" bigint, "p_fecha_salida" "date", "p_id_nuevo_estado" bigint, "p_observaciones" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_permanencia BIGINT;
    v_fecha_ingreso DATE;
    v_nombre_estado VARCHAR(50);
BEGIN

    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    -- Buscar y bloquear permanencia activa.
    SELECT
        id_permanencia,
        fecha_ingreso
    INTO
        v_id_permanencia,
        v_fecha_ingreso
    FROM public.permanencia_animal_hogar
    WHERE id_animal = p_id_animal
      AND fecha_salida IS NULL
    FOR UPDATE;

    IF v_id_permanencia IS NULL THEN
        RAISE EXCEPTION 'El animal no posee un hogar temporal activo.';
    END IF;

    -- La salida no puede ser anterior al ingreso.
    IF p_fecha_salida < v_fecha_ingreso THEN
        RAISE EXCEPTION
            'La fecha de salida no puede ser anterior a la fecha de ingreso.';
    END IF;

    -- Revisar el nuevo estado.
    SELECT nombre_estado
    INTO v_nombre_estado
    FROM public.estado
    WHERE id_estado = p_id_nuevo_estado
      AND activo = TRUE;

    IF v_nombre_estado IS NULL THEN
        RAISE EXCEPTION 'El nuevo estado no existe o se encuentra inactivo.';
    END IF;

    -- Salir de un hogar no puede dejar al animal
    -- nuevamente en "En hogar temporal".
    IF v_nombre_estado = 'En hogar temporal' THEN
        RAISE EXCEPTION
            'Para cambiar de hogar temporal debe utilizarse la operación correspondiente.';
    END IF;

    -- Adoptado requiere su propio proceso.
    IF v_nombre_estado = 'Adoptado' THEN
        RAISE EXCEPTION
            'El estado Adoptado solo puede asignarse mediante el proceso de adopción.';
    END IF;

    -- Cerrar permanencia.
    UPDATE public.permanencia_animal_hogar
    SET
        fecha_salida = p_fecha_salida,
        observaciones = CASE
            WHEN p_observaciones IS NULL THEN observaciones
            WHEN observaciones IS NULL THEN p_observaciones
            ELSE observaciones || E'\n' || p_observaciones
        END
    WHERE id_permanencia = v_id_permanencia;

    -- Cambiar estado e historial.
    PERFORM public._cambiar_estado_animal(
        p_id_animal,
        p_id_nuevo_estado,
        'Salida de hogar temporal',
        p_observaciones
    );

END;
$$;

-- RPC: crea la permanencia y deja al animal En hogar temporal. Bloquea la fila del animal (FOR UPDATE)
-- para evitar dos ingresos simultáneos.
CREATE OR REPLACE FUNCTION "public"."ingresar_hogar_temporal"("p_id_animal" bigint, "p_id_hogar" bigint, "p_fecha_ingreso" "date", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_permanencia BIGINT;
    v_id_estado_hogar BIGINT;
BEGIN

    -- Verificar usuario autorizado.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    -- Verificar y bloquear animal activo.
    PERFORM 1
    FROM public.animal
    WHERE id_animal = p_id_animal
      AND activo = TRUE
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El animal no existe o se encuentra inactivo.';
    END IF;

    -- Un animal con adopción vigente (o en estado Adoptado)
    -- no puede ingresar a un hogar temporal: primero debe
    -- registrarse la devolución.
    IF EXISTS (
        SELECT 1
        FROM public.adopcion
        WHERE id_animal = p_id_animal
          AND fecha_finalizacion IS NULL
    ) OR EXISTS (
        SELECT 1
        FROM public.animal a
        JOIN public.estado e
            ON e.id_estado = a.id_estado_actual
        WHERE a.id_animal = p_id_animal
          AND e.nombre_estado = 'Adoptado'
    ) THEN
        RAISE EXCEPTION
            'El animal tiene una adopción activa. No puede ingresar a un hogar temporal mientras la adopción esté vigente.';
    END IF;

    -- Verificar hogar activo.
    IF NOT EXISTS (
        SELECT 1
        FROM public.hogar_temporal
        WHERE id_hogar = p_id_hogar
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION 'El hogar temporal no existe o se encuentra inactivo.';
    END IF;

    -- Comprobar que no tenga otra permanencia activa.
    IF EXISTS (
        SELECT 1
        FROM public.permanencia_animal_hogar
        WHERE id_animal = p_id_animal
          AND fecha_salida IS NULL
    ) THEN
        RAISE EXCEPTION 'El animal ya posee un hogar temporal activo.';
    END IF;

    -- Obtener estado "En hogar temporal".
    SELECT id_estado
    INTO v_id_estado_hogar
    FROM public.estado
    WHERE nombre_estado = 'En hogar temporal'
      AND activo = TRUE;

    IF v_id_estado_hogar IS NULL THEN
        RAISE EXCEPTION 'No existe el estado activo En hogar temporal.';
    END IF;

    -- Crear permanencia.
    INSERT INTO public.permanencia_animal_hogar (
        id_animal,
        id_hogar,
        fecha_ingreso,
        observaciones
    )
    VALUES (
        p_id_animal,
        p_id_hogar,
        p_fecha_ingreso,
        p_observaciones
    )
    RETURNING id_permanencia INTO v_id_permanencia;

    -- Actualizar estado e historial.
    PERFORM public._cambiar_estado_animal(
        p_id_animal,
        v_id_estado_hogar,
        'Ingreso a hogar temporal',
        p_observaciones
    );

    RETURN v_id_permanencia;

END;
$$;

-- RPC de lectura: une public.usuario con el correo de auth.users (tabla no accesible desde el navegador).
CREATE OR REPLACE FUNCTION "public".listar_usuarias()
RETURNS TABLE (
    id_usuario uuid,
    nombre text,
    email text,
    activo boolean,
    fecha_registro timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    RETURN QUERY
    SELECT u.id_usuario, u.nombre::text, a.email::text, u.activo, u.fecha_registro
    FROM public.usuario u
    LEFT JOIN auth.users a ON a.id = u.id_usuario
    ORDER BY u.fecha_registro;
END;
$$;

COMMENT ON FUNCTION "public"."listar_usuarias"() IS 'Usuarias internas con su correo de Supabase Auth (solo lectura) para Configuración → Usuarias.';

-- RPC: elimina solo una relación profesional ↔ esterilización ingresada por error; nunca el profesional
-- ni la última relación del animal.
CREATE OR REPLACE FUNCTION "public".quitar_profesional_esterilizacion(p_id_esterilizacion_profesional bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
    v_id_animal_esterilizacion bigint;
    v_total integer;
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    SELECT id_animal_esterilizacion
    INTO v_id_animal_esterilizacion
    FROM public.esterilizacion_profesional
    WHERE id_esterilizacion_profesional = p_id_esterilizacion_profesional;

    IF v_id_animal_esterilizacion IS NULL THEN
        RAISE EXCEPTION 'La asociación indicada no existe.';
    END IF;

    -- Serializa operaciones concurrentes sobre el mismo animal.
    PERFORM 1
    FROM public.animal_esterilizacion
    WHERE id_animal_esterilizacion = v_id_animal_esterilizacion
    FOR UPDATE;

    SELECT count(*)
    INTO v_total
    FROM public.esterilizacion_profesional
    WHERE id_animal_esterilizacion = v_id_animal_esterilizacion;

    IF v_total <= 1 THEN
        RAISE EXCEPTION 'No es posible quitar al último profesional asociado. Agrega primero el profesional correcto.';
    END IF;

    DELETE FROM public.esterilizacion_profesional
    WHERE id_esterilizacion_profesional = p_id_esterilizacion_profesional;
END;
$$;

COMMENT ON FUNCTION "public"."quitar_profesional_esterilizacion"("p_id_esterilizacion_profesional" bigint) IS 'Corrige una asociación profesional–esterilización ingresada por error. No elimina al profesional ni permite dejar al animal sin profesionales.';

-- RPC: crea la adopción (Activa), cierra la permanencia en hogar si existe y deja al animal Adoptado.
CREATE OR REPLACE FUNCTION "public"."registrar_adopcion"("p_id_animal" bigint, "p_id_adoptante" bigint, "p_fecha_adopcion" "date", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_adopcion BIGINT;
    v_id_estado_adopcion BIGINT;
    v_id_estado_adoptado BIGINT;
    v_id_permanencia BIGINT;
    v_fecha_ingreso DATE;
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    -- Verificar animal.
    IF NOT EXISTS (
        SELECT 1
        FROM public.animal
        WHERE id_animal = p_id_animal
          AND activo = TRUE
    ) THEN
        RAISE EXCEPTION 'El animal no existe o se encuentra inactivo.';
    END IF;

    -- Verificar adoptante.
    IF NOT EXISTS (
        SELECT 1
        FROM public.adoptante
        WHERE id_adoptante = p_id_adoptante
    ) THEN
        RAISE EXCEPTION 'El adoptante no existe.';
    END IF;

    -- Impedir dos adopciones abiertas.
    IF EXISTS (
        SELECT 1
        FROM public.adopcion
        WHERE id_animal = p_id_animal
          AND fecha_finalizacion IS NULL
    ) THEN
        RAISE EXCEPTION 'El animal ya posee una adopción activa.';
    END IF;

    -- Obtener estado inicial de la adopción.
    SELECT id_estado_adopcion
    INTO v_id_estado_adopcion
    FROM public.estado_adopcion
    WHERE nombre = 'Activa'
      AND activo = TRUE;

    IF v_id_estado_adopcion IS NULL THEN
        RAISE EXCEPTION 'No existe el estado de adopción Activa.';
    END IF;

    -- Obtener estado del animal.
    SELECT id_estado
    INTO v_id_estado_adoptado
    FROM public.estado
    WHERE nombre_estado = 'Adoptado'
      AND activo = TRUE;

    IF v_id_estado_adoptado IS NULL THEN
        RAISE EXCEPTION 'No existe el estado Adoptado.';
    END IF;

    -- Si tiene hogar temporal activo, lo cerramos.
    SELECT id_permanencia, fecha_ingreso
    INTO v_id_permanencia, v_fecha_ingreso
    FROM public.permanencia_animal_hogar
    WHERE id_animal = p_id_animal
      AND fecha_salida IS NULL
    FOR UPDATE;

    IF v_id_permanencia IS NOT NULL THEN

        IF p_fecha_adopcion < v_fecha_ingreso THEN
            RAISE EXCEPTION
                'La fecha de adopción no puede ser anterior al ingreso al hogar temporal.';
        END IF;

        UPDATE public.permanencia_animal_hogar
        SET fecha_salida = p_fecha_adopcion
        WHERE id_permanencia = v_id_permanencia;

    END IF;

    -- Crear adopción.
    INSERT INTO public.adopcion (
        id_animal,
        id_adoptante,
        id_estado_adopcion,
        fecha_adopcion,
        observaciones
    )
    VALUES (
        p_id_animal,
        p_id_adoptante,
        v_id_estado_adopcion,
        p_fecha_adopcion,
        p_observaciones
    )
    RETURNING id_adopcion INTO v_id_adopcion;

    -- Cambiar estado del animal.
    PERFORM public._cambiar_estado_animal(
        p_id_animal,
        v_id_estado_adoptado,
        'Registro de adopción',
        p_observaciones
    );

    RETURN v_id_adopcion;
END;
$$;

-- RPC de alta: valida microchip único, crea el animal en estado Rescatado y su primer historial.
-- p_estado_esterilizacion es opcional (por defecto 'Sin información').
CREATE OR REPLACE FUNCTION "public"."registrar_animal"("p_id_especie" bigint, "p_id_rango_etario" bigint, "p_nombre" character varying, "p_sexo" character varying, "p_tamano" character varying, "p_fecha_nacimiento" "date", "p_fecha_rescate" "date", "p_lugar_rescate" character varying, "p_caracteristicas" "text", "p_personalidad" "text", "p_historia_rescate" "text", "p_observaciones" "text", "p_microchip" character varying, "p_estado_registro_nacional" character varying, "p_estado_esterilizacion" character varying DEFAULT 'Sin información'::character varying) RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_estado_rescatado BIGINT;
    v_id_animal BIGINT;
BEGIN

    -- 1. Verificar que quien ejecuta la función sea
    --    una usuaria autenticada y activa.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;


    -- 2. Validar que el microchip no se encuentre asociado
    --    previamente a otro animal.
    IF p_microchip IS NOT NULL
       AND EXISTS (
            SELECT 1
            FROM public.animal
            WHERE microchip = p_microchip
       )
    THEN
        RAISE EXCEPTION
            'El microchip % ya se encuentra asociado a un animal registrado.',
            p_microchip;
    END IF;


    -- 3. Obtener el identificador del estado "Rescatado".
    SELECT id_estado
    INTO v_id_estado_rescatado
    FROM public.estado
    WHERE nombre_estado = 'Rescatado'
      AND activo = TRUE;

    IF v_id_estado_rescatado IS NULL THEN
        RAISE EXCEPTION
            'No existe un estado activo denominado Rescatado.';
    END IF;


    -- 4. Crear la ficha del animal con estado inicial Rescatado.
    --    Si no se informa la esterilización, queda 'Sin información'.
    INSERT INTO public.animal (
        id_estado_actual,
        id_especie,
        id_rango_etario,
        nombre,
        sexo,
        tamaño,
        fecha_nacimiento,
        fecha_rescate,
        lugar_rescate,
        caracteristicas,
        personalidad,
        historia_rescate,
        observaciones,
        microchip,
        estado_registro_nacional,
        estado_esterilizacion
    )
    VALUES (
        v_id_estado_rescatado,
        p_id_especie,
        p_id_rango_etario,
        p_nombre,
        p_sexo,
        p_tamano,
        p_fecha_nacimiento,
        p_fecha_rescate,
        p_lugar_rescate,
        p_caracteristicas,
        p_personalidad,
        p_historia_rescate,
        p_observaciones,
        p_microchip,
        p_estado_registro_nacional,
        COALESCE(p_estado_esterilizacion, 'Sin información')
    )
    RETURNING id_animal INTO v_id_animal;


    -- 5. Crear automáticamente el primer registro
    --    del historial de estados.
    INSERT INTO public.historial_estado (
        id_animal,
        id_estado,
        fecha_inicio,
        motivo_cambio,
        observaciones
    )
    VALUES (
        v_id_animal,
        v_id_estado_rescatado,
        CURRENT_TIMESTAMP,
        'Registro inicial del animal',
        NULL
    );


    -- 6. Devolver el ID del animal recién creado.
    RETURN v_id_animal;

END;
$$;

-- RPC usada por la Edge Function subir-archivo-drive: registra ARCHIVO y lo asocia a su contexto
-- (animal, adopción, gasto, proyecto, esterilización o Fundación) en una sola transacción.
CREATE OR REPLACE FUNCTION "public"."registrar_archivo"("p_id_categoria_archivo" bigint, "p_nombre_archivo" character varying, "p_nombre_original" character varying, "p_mime_type" character varying, "p_id_externo" character varying, "p_fecha_documento" "date", "p_descripcion" "text", "p_tipo_contexto" character varying, "p_id_contexto" bigint DEFAULT NULL::bigint) RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_archivo BIGINT;
BEGIN

    -- Verificar usuario autenticado y activo.
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION
            'Usuario no autorizado o inactivo.';
    END IF;


    -- Verificar tipo de contexto permitido.
    IF p_tipo_contexto NOT IN (
        'animal',
        'adopcion',
        'gasto',
        'proyecto',
        'esterilizacion',
        'fundacion'
    ) THEN
        RAISE EXCEPTION
            'Tipo de contexto de archivo no válido.';
    END IF;


    -- Todos los contextos, excepto Fundación,
    -- requieren el ID del registro relacionado.
    IF p_tipo_contexto <> 'fundacion'
       AND p_id_contexto IS NULL THEN

        RAISE EXCEPTION
            'Debe indicarse el registro al cual pertenece el archivo.';

    END IF;


    -- Crear registro principal del archivo.
    INSERT INTO public.archivo (
        id_categoria_archivo,
        nombre_archivo,
        nombre_original,
        mime_type,
        id_externo,
        fecha_documento,
        descripcion
    )
    VALUES (
        p_id_categoria_archivo,
        p_nombre_archivo,
        p_nombre_original,
        p_mime_type,
        p_id_externo,
        p_fecha_documento,
        p_descripcion
    )
    RETURNING id_archivo
    INTO v_id_archivo;


    -- Asociar el archivo según su contexto.
    CASE p_tipo_contexto

        -- ----------------------------------------------------
        -- ARCHIVO DE ANIMAL
        -- ----------------------------------------------------
        WHEN 'animal' THEN

            INSERT INTO public.animal_archivo (
                id_animal,
                id_archivo
            )
            VALUES (
                p_id_contexto,
                v_id_archivo
            );


        -- ----------------------------------------------------
        -- ARCHIVO DE ADOPCIÓN
        -- ----------------------------------------------------
        WHEN 'adopcion' THEN

            INSERT INTO public.adopcion_archivo (
                id_adopcion,
                id_archivo
            )
            VALUES (
                p_id_contexto,
                v_id_archivo
            );


        -- ----------------------------------------------------
        -- ARCHIVO DE GASTO
        -- ----------------------------------------------------
        WHEN 'gasto' THEN

            INSERT INTO public.gasto_archivo (
                id_gasto,
                id_archivo
            )
            VALUES (
                p_id_contexto,
                v_id_archivo
            );


        -- ----------------------------------------------------
        -- ARCHIVO DE PROYECTO DE ESTERILIZACIÓN
        -- ----------------------------------------------------
        WHEN 'proyecto' THEN

            INSERT INTO public.proyecto_archivo (
                id_proyecto,
                id_archivo
            )
            VALUES (
                p_id_contexto,
                v_id_archivo
            );


        -- ----------------------------------------------------
        -- ARCHIVO DE ESTERILIZACIÓN
        -- ----------------------------------------------------
        WHEN 'esterilizacion' THEN

            INSERT INTO public.esterilizacion_archivo (
                id_animal_esterilizacion,
                id_archivo
            )
            VALUES (
                p_id_contexto,
                v_id_archivo
            );


        -- ----------------------------------------------------
        -- DOCUMENTACIÓN GENERAL DE LA FUNDACIÓN
        -- ----------------------------------------------------
        WHEN 'fundacion' THEN

            INSERT INTO public.fundacion_archivo (
                id_archivo
            )
            VALUES (
                v_id_archivo
            );

    END CASE;


    RETURN v_id_archivo;

END;
$$;

-- RPC: finaliza la adopción como Devuelto (queda en el historial) y asigna la nueva situación del animal.
CREATE OR REPLACE FUNCTION "public"."registrar_devolucion"("p_id_adopcion" bigint, "p_fecha_devolucion" "date", "p_id_nuevo_estado" bigint, "p_motivo" "text" DEFAULT NULL::"text", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_id_animal BIGINT;
    v_fecha_adopcion DATE;
    v_id_estado_devuelto BIGINT;
    v_nombre_nuevo_estado VARCHAR(50);
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    -- Obtener y bloquear adopción activa.
    SELECT id_animal, fecha_adopcion
    INTO v_id_animal, v_fecha_adopcion
    FROM public.adopcion
    WHERE id_adopcion = p_id_adopcion
      AND fecha_finalizacion IS NULL
    FOR UPDATE;

    IF v_id_animal IS NULL THEN
        RAISE EXCEPTION 'La adopción no existe o ya se encuentra finalizada.';
    END IF;

    IF p_fecha_devolucion < v_fecha_adopcion THEN
        RAISE EXCEPTION
            'La fecha de devolución no puede ser anterior a la fecha de adopción.';
    END IF;

    -- Obtener estado "Devuelto".
    SELECT id_estado_adopcion
    INTO v_id_estado_devuelto
    FROM public.estado_adopcion
    WHERE nombre = 'Devuelto'
      AND activo = TRUE;

    IF v_id_estado_devuelto IS NULL THEN
        RAISE EXCEPTION 'No existe el estado de adopción Devuelto.';
    END IF;

    -- Comprobar nuevo estado del animal.
    SELECT nombre_estado
    INTO v_nombre_nuevo_estado
    FROM public.estado
    WHERE id_estado = p_id_nuevo_estado
      AND activo = TRUE;

    IF v_nombre_nuevo_estado IS NULL THEN
        RAISE EXCEPTION 'El nuevo estado del animal no existe o está inactivo.';
    END IF;

    -- Una devolución no puede dejarlo Adoptado.
    IF v_nombre_nuevo_estado = 'Adoptado' THEN
        RAISE EXCEPTION
            'Un animal devuelto no puede conservar el estado Adoptado.';
    END IF;

    -- Tampoco puede inventar un hogar temporal sin permanencia.
    IF v_nombre_nuevo_estado = 'En hogar temporal' THEN
        RAISE EXCEPTION
            'Para ingresar el animal a un hogar temporal debe utilizarse el proceso correspondiente.';
    END IF;

    -- Finalizar adopción conservando su historia.
    UPDATE public.adopcion
    SET
        id_estado_adopcion = v_id_estado_devuelto,
        fecha_finalizacion = p_fecha_devolucion,
        motivo_finalizacion = p_motivo,
        observaciones = CASE
            WHEN p_observaciones IS NULL THEN observaciones
            WHEN observaciones IS NULL THEN p_observaciones
            ELSE observaciones || E'\n' || p_observaciones
        END
    WHERE id_adopcion = p_id_adopcion;

    -- Cambiar situación actual del animal.
    PERFORM public._cambiar_estado_animal(
        v_id_animal,
        p_id_nuevo_estado,
        'Devolución de adopción',
        p_observaciones
    );
END;
$$;

-- RPC: registra un contacto posterior a la adopción; la fecha no puede ser anterior a la adopción.
CREATE OR REPLACE FUNCTION "public"."registrar_seguimiento"("p_id_adopcion" bigint, "p_fecha" "date", "p_medio_contacto" character varying, "p_situacion_animal" "text" DEFAULT NULL::"text", "p_observaciones" "text" DEFAULT NULL::"text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
    v_fecha_adopcion DATE;
    v_id_seguimiento BIGINT;
BEGIN
    IF NOT public.es_usuario_activo() THEN
        RAISE EXCEPTION 'Usuario no autorizado o inactivo.';
    END IF;

    SELECT fecha_adopcion
    INTO v_fecha_adopcion
    FROM public.adopcion
    WHERE id_adopcion = p_id_adopcion;

    IF v_fecha_adopcion IS NULL THEN
        RAISE EXCEPTION 'La adopción indicada no existe.';
    END IF;

    IF p_fecha < v_fecha_adopcion THEN
        RAISE EXCEPTION
            'La fecha del seguimiento no puede ser anterior a la fecha de adopción.';
    END IF;

    INSERT INTO public.seguimiento (
        id_adopcion,
        fecha,
        medio_contacto,
        situacion_animal,
        observaciones
    )
    VALUES (
        p_id_adopcion,
        p_fecha,
        p_medio_contacto,
        p_situacion_animal,
        p_observaciones
    )
    RETURNING id_seguimiento INTO v_id_seguimiento;

    RETURN v_id_seguimiento;
END;
$$;

COMMIT;
