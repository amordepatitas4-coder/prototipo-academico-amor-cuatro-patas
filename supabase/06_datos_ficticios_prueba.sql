-- ========================================================================
-- PROTOTIPO ACADÉMICO · Taller de Diseño de Sistemas
-- Base de datos del Sistema Web de Gestión de Rescate y Adopción Animal
-- Script 06: Registros ficticios para las pruebas
-- ========================================================================
-- Todos los datos son inventados y se identifican con «Prueba QA».
-- No hay personas, teléfonos, correos ni RUT reales: los correos usan el
-- dominio reservado example.com, los teléfonos son +56 9 0000 000X y los
-- RUT 11111111-1 / 22222222-2 son ficticios con dígito verificador válido.
-- Los microchips comienzan con 900000000000 (valores de prueba).
--
-- Requiere los scripts 01 a 05. Se inserta como postgres desde el SQL Editor
-- (sin pasar por las RPC, que exigen una usuaria autenticada), por lo que el
-- bloque reproduce manualmente las reglas que esas RPC garantizan:
--   · animal.id_estado_actual = estado del historial abierto (uno por animal);
--   · «En hogar temporal» ⇔ una permanencia activa; «Adoptado» ⇔ una adopción activa;
--   · la suma de lo asignado de cada gasto no supera su monto.
-- No crea usuarias: se crean en Supabase Auth (ver configuración manual).
-- No crea documentos: la gestión documental depende de Google Drive, que
-- queda fuera del prototipo.
-- ========================================================================

BEGIN;

DO $qa$
DECLARE
    -- catálogos
    e_rescatado bigint; e_tratamiento bigint; e_hogar bigint; e_disponible bigint; e_adoptado bigint;
    sp_canino bigint; sp_felino bigint;
    r_cachorro bigint; r_joven bigint; r_adulto bigint; r_senior bigint;
    ta_consulta bigint; ta_vacuna bigint;
    ea_activa bigint; ea_devuelto bigint;
    cg_vet bigint; cg_alim bigint; cg_transp bigint;
    ep_ejecucion bigint;
    -- registros
    h1 bigint; h2 bigint; ad1 bigint; ad2 bigint; pr1 bigint; pr2 bigint;
    a_luna bigint; a_sol bigint; a_toby bigint; a_nala bigint; a_max bigint;
    adop_toby bigint; g1 bigint; g2 bigint; proy bigint; ae1 bigint; ae2 bigint;
BEGIN
    IF EXISTS (SELECT 1 FROM public.animal WHERE nombre LIKE '%Prueba QA') THEN
        RAISE EXCEPTION 'Los datos ficticios ya fueron cargados.';
    END IF;

    SELECT id_estado INTO STRICT e_rescatado  FROM public.estado WHERE nombre_estado = 'Rescatado';
    SELECT id_estado INTO STRICT e_tratamiento FROM public.estado WHERE nombre_estado = 'En tratamiento';
    SELECT id_estado INTO STRICT e_hogar      FROM public.estado WHERE nombre_estado = 'En hogar temporal';
    SELECT id_estado INTO STRICT e_disponible FROM public.estado WHERE nombre_estado = 'Disponible para adopción';
    SELECT id_estado INTO STRICT e_adoptado   FROM public.estado WHERE nombre_estado = 'Adoptado';
    SELECT id_especie INTO STRICT sp_canino FROM public.especie WHERE nombre = 'Canino';
    SELECT id_especie INTO STRICT sp_felino FROM public.especie WHERE nombre = 'Felino';
    SELECT id_rango_etario INTO STRICT r_cachorro FROM public.rango_etario WHERE nombre = 'Cachorro';
    SELECT id_rango_etario INTO STRICT r_joven    FROM public.rango_etario WHERE nombre = 'Joven';
    SELECT id_rango_etario INTO STRICT r_adulto   FROM public.rango_etario WHERE nombre = 'Adulto';
    SELECT id_rango_etario INTO STRICT r_senior   FROM public.rango_etario WHERE nombre = 'Senior';
    SELECT id_tipo_atencion INTO STRICT ta_consulta FROM public.tipo_atencion_sanitaria WHERE nombre = 'Consulta veterinaria';
    SELECT id_tipo_atencion INTO STRICT ta_vacuna   FROM public.tipo_atencion_sanitaria WHERE nombre = 'Vacunación';
    SELECT id_estado_adopcion INTO STRICT ea_activa   FROM public.estado_adopcion WHERE nombre = 'Activa';
    SELECT id_estado_adopcion INTO STRICT ea_devuelto FROM public.estado_adopcion WHERE nombre = 'Devuelto';
    SELECT id_categoria_gasto INTO STRICT cg_vet    FROM public.categoria_gasto WHERE nombre = 'Veterinario';
    SELECT id_categoria_gasto INTO STRICT cg_alim   FROM public.categoria_gasto WHERE nombre = 'Alimentación';
    SELECT id_categoria_gasto INTO STRICT cg_transp FROM public.categoria_gasto WHERE nombre = 'Transporte';
    SELECT id_estado_proyecto INTO STRICT ep_ejecucion FROM public.estado_proyecto WHERE nombre = 'En ejecución';

    -- ---------------------------------------------------------------- hogares, adoptantes y profesionales
    INSERT INTO public.hogar_temporal (nombre_responsable, telefono, email, direccion, observaciones)
    VALUES ('Hogar Prueba QA', '+56 9 0000 0001', 'hogar.qa1@example.com', 'Calle Ficticia 101, Comuna de Prueba', 'Registro ficticio para pruebas.')
    RETURNING id_hogar INTO h1;
    INSERT INTO public.hogar_temporal (nombre_responsable, telefono, email, direccion, observaciones)
    VALUES ('Hogar Prueba QA 2', '+56 9 0000 0002', 'hogar.qa2@example.com', 'Pasaje Ficticio 202, Comuna de Prueba', 'Registro ficticio para pruebas.')
    RETURNING id_hogar INTO h2;

    INSERT INTO public.adoptante (nombre, rut, telefono, email, direccion, edad, ocupacion, observaciones)
    VALUES ('Adoptante Prueba QA Uno', '11111111-1', '+56 9 0000 0003', 'adoptante.qa1@example.com', 'Avenida Ficticia 303, Comuna de Prueba', 34, 'Docente', 'Registro ficticio para pruebas.')
    RETURNING id_adoptante INTO ad1;
    INSERT INTO public.adoptante (nombre, rut, telefono, email, direccion, edad, ocupacion, observaciones)
    VALUES ('Adoptante Prueba QA Dos', '22222222-2', '+56 9 0000 0004', 'adoptante.qa2@example.com', 'Avenida Ficticia 404, Comuna de Prueba', 41, 'Diseñadora', 'Registro ficticio para pruebas.')
    RETURNING id_adoptante INTO ad2;

    INSERT INTO public.profesional (nombre, profesion, telefono, email, observaciones)
    VALUES ('Veterinario Prueba QA', 'Médico veterinario', '+56 9 0000 0005', 'veterinario.qa@example.com', 'Registro ficticio para pruebas.')
    RETURNING id_profesional INTO pr1;
    INSERT INTO public.profesional (nombre, profesion, telefono, email, observaciones)
    VALUES ('Asistente Prueba QA', 'Técnico veterinario', '+56 9 0000 0006', 'asistente.qa@example.com', 'Registro ficticio para pruebas.')
    RETURNING id_profesional INTO pr2;

    -- ---------------------------------------------------------------- animales rescatados
    -- 1. Luna: recién rescatada, sin procesos abiertos.
    INSERT INTO public.animal (id_estado_actual, id_especie, id_rango_etario, nombre, sexo, tamaño, fecha_rescate, lugar_rescate,
        caracteristicas, personalidad, historia_rescate, microchip, estado_registro_nacional, estado_esterilizacion)
    VALUES (e_rescatado, sp_canino, r_adulto, 'Luna Prueba QA', 'Hembra', 'Mediano', DATE '2026-08-01', 'Sector Ficticio Norte',
        'Pelaje café claro (dato de prueba).', 'Tranquila y sociable.', 'Rescate ficticio para pruebas.', '900000000000001', 'No verificado', 'Sin información')
    RETURNING id_animal INTO a_luna;
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, motivo_cambio)
    VALUES (a_luna, e_rescatado, TIMESTAMPTZ '2026-08-01 10:00:00-04', 'Registro inicial del animal');

    -- 2. Sol: en hogar temporal (permanencia activa).
    INSERT INTO public.animal (id_estado_actual, id_especie, id_rango_etario, nombre, sexo, tamaño, fecha_rescate, lugar_rescate,
        caracteristicas, personalidad, historia_rescate, estado_esterilizacion)
    VALUES (e_hogar, sp_felino, r_joven, 'Sol Prueba QA', 'Macho', 'Pequeño', DATE '2026-08-05', 'Sector Ficticio Sur',
        'Gato atigrado (dato de prueba).', 'Curioso y juguetón.', 'Rescate ficticio para pruebas.', 'No esterilizado')
    RETURNING id_animal INTO a_sol;
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, fecha_fin, motivo_cambio) VALUES
        (a_sol, e_rescatado, TIMESTAMPTZ '2026-08-05 09:00:00-04', TIMESTAMPTZ '2026-08-10 12:00:00-04', 'Registro inicial del animal');
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, motivo_cambio) VALUES
        (a_sol, e_hogar, TIMESTAMPTZ '2026-08-10 12:00:00-04', 'Ingreso a hogar temporal');
    INSERT INTO public.permanencia_animal_hogar (id_animal, id_hogar, fecha_ingreso, observaciones)
    VALUES (a_sol, h1, DATE '2026-08-10', 'Permanencia ficticia activa.');

    -- 3. Toby: adoptado (adopción activa con un seguimiento).
    INSERT INTO public.animal (id_estado_actual, id_especie, id_rango_etario, nombre, sexo, tamaño, fecha_rescate, lugar_rescate,
        caracteristicas, personalidad, historia_rescate, microchip, estado_registro_nacional, estado_esterilizacion)
    VALUES (e_adoptado, sp_canino, r_adulto, 'Toby Prueba QA', 'Macho', 'Grande', DATE '2026-07-01', 'Sector Ficticio Centro',
        'Pelaje negro (dato de prueba).', 'Enérgico y cariñoso.', 'Rescate ficticio para pruebas.', '900000000000002', 'Inscrito', 'Esterilizado')
    RETURNING id_animal INTO a_toby;
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, fecha_fin, motivo_cambio) VALUES
        (a_toby, e_rescatado,  TIMESTAMPTZ '2026-07-01 10:00:00-04', TIMESTAMPTZ '2026-07-20 10:00:00-04', 'Registro inicial del animal'),
        (a_toby, e_disponible, TIMESTAMPTZ '2026-07-20 10:00:00-04', TIMESTAMPTZ '2026-08-15 11:00:00-04', 'Apto para adopción');
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, motivo_cambio) VALUES
        (a_toby, e_adoptado, TIMESTAMPTZ '2026-08-15 11:00:00-04', 'Registro de adopción');
    INSERT INTO public.adopcion (id_animal, id_adoptante, id_estado_adopcion, fecha_adopcion, observaciones)
    VALUES (a_toby, ad1, ea_activa, DATE '2026-08-15', 'Adopción ficticia vigente.')
    RETURNING id_adopcion INTO adop_toby;
    INSERT INTO public.seguimiento (id_adopcion, fecha, medio_contacto, situacion_animal, observaciones)
    VALUES (adop_toby, DATE '2026-09-15', 'WhatsApp', 'Se adapta bien a su nuevo hogar (dato de prueba).', 'Seguimiento ficticio.');

    -- 4. Nala: pasó por un hogar temporal, fue adoptada y devuelta; hoy disponible.
    INSERT INTO public.animal (id_estado_actual, id_especie, id_rango_etario, nombre, sexo, tamaño, fecha_nacimiento, fecha_rescate,
        lugar_rescate, caracteristicas, personalidad, historia_rescate, estado_esterilizacion)
    VALUES (e_disponible, sp_felino, r_cachorro, 'Nala Prueba QA', 'Hembra', 'Pequeño', DATE '2026-03-01', DATE '2026-06-01',
        'Sector Ficticio Oriente', 'Gata blanca con manchas grises (dato de prueba).', 'Tímida al inicio.', 'Rescate ficticio para pruebas.', 'Sin información')
    RETURNING id_animal INTO a_nala;
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, fecha_fin, motivo_cambio) VALUES
        (a_nala, e_rescatado,  TIMESTAMPTZ '2026-06-01 10:00:00-04', TIMESTAMPTZ '2026-06-05 10:00:00-04', 'Registro inicial del animal'),
        (a_nala, e_hogar,      TIMESTAMPTZ '2026-06-05 10:00:00-04', TIMESTAMPTZ '2026-07-01 10:00:00-04', 'Ingreso a hogar temporal'),
        (a_nala, e_disponible, TIMESTAMPTZ '2026-07-01 10:00:00-04', TIMESTAMPTZ '2026-07-10 10:00:00-04', 'Término de permanencia'),
        (a_nala, e_adoptado,   TIMESTAMPTZ '2026-07-10 10:00:00-04', TIMESTAMPTZ '2026-08-20 10:00:00-04', 'Registro de adopción');
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, motivo_cambio) VALUES
        (a_nala, e_disponible, TIMESTAMPTZ '2026-08-20 10:00:00-04', 'Devolución de adopción');
    INSERT INTO public.permanencia_animal_hogar (id_animal, id_hogar, fecha_ingreso, fecha_salida, observaciones)
    VALUES (a_nala, h2, DATE '2026-06-05', DATE '2026-07-01', 'Permanencia ficticia finalizada.');
    INSERT INTO public.adopcion (id_animal, id_adoptante, id_estado_adopcion, fecha_adopcion, fecha_finalizacion, motivo_finalizacion, observaciones)
    VALUES (a_nala, ad2, ea_devuelto, DATE '2026-07-10', DATE '2026-08-20', 'Devolución ficticia para pruebas.', 'Adopción ficticia finalizada.');

    -- 5. Max: en tratamiento, con atenciones sanitarias.
    INSERT INTO public.animal (id_estado_actual, id_especie, id_rango_etario, nombre, sexo, tamaño, fecha_rescate, lugar_rescate,
        caracteristicas, personalidad, historia_rescate, estado_registro_nacional, estado_esterilizacion)
    VALUES (e_tratamiento, sp_canino, r_senior, 'Max Prueba QA', 'Macho', 'Mediano', DATE '2026-09-01', 'Sector Ficticio Poniente',
        'Pelaje gris (dato de prueba).', 'Calmado.', 'Rescate ficticio para pruebas.', 'No inscrito', 'No esterilizado')
    RETURNING id_animal INTO a_max;
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, fecha_fin, motivo_cambio) VALUES
        (a_max, e_rescatado, TIMESTAMPTZ '2026-09-01 10:00:00-04', TIMESTAMPTZ '2026-09-03 10:00:00-04', 'Registro inicial del animal');
    INSERT INTO public.historial_estado (id_animal, id_estado, fecha_inicio, motivo_cambio) VALUES
        (a_max, e_tratamiento, TIMESTAMPTZ '2026-09-03 10:00:00-04', 'Inicio de tratamiento');
    INSERT INTO public.atencion_sanitaria (id_animal, id_tipo_atencion, fecha, veterinario, tratamiento, medicamento, proximo_control, observaciones) VALUES
        (a_max, ta_consulta, DATE '2026-09-02', 'Veterinario Prueba QA', 'Tratamiento ficticio.', 'Medicamento ficticio.', DATE '2026-09-16', 'Atención ficticia.'),
        (a_max, ta_vacuna,   DATE '2026-09-16', 'Veterinario Prueba QA', NULL, 'Vacuna ficticia.', NULL, 'Atención ficticia.');

    -- ---------------------------------------------------------------- gastos
    INSERT INTO public.gasto (id_categoria_gasto, fecha, descripcion, monto, observaciones)
    VALUES (cg_vet, DATE '2026-09-02', 'Consulta y exámenes (gasto de prueba QA)', 45000, 'Gasto ficticio asignado en su totalidad.')
    RETURNING id_gasto INTO g1;
    INSERT INTO public.animal_gasto (id_animal, id_gasto, monto_asignado) VALUES (a_max, g1, 30000), (a_luna, g1, 15000);
    INSERT INTO public.gasto (id_categoria_gasto, fecha, descripcion, monto, observaciones)
    VALUES (cg_alim, DATE '2026-09-10', 'Alimento (gasto de prueba QA)', 38000, 'Gasto ficticio asignado en forma parcial.')
    RETURNING id_gasto INTO g2;
    INSERT INTO public.animal_gasto (id_animal, id_gasto, monto_asignado) VALUES (a_sol, g2, 10000);
    INSERT INTO public.gasto (id_categoria_gasto, fecha, descripcion, monto, observaciones)
    VALUES (cg_transp, DATE '2026-09-12', 'Traslado (gasto general de prueba QA)', 12000, 'Gasto ficticio sin asignación a animales.');

    -- ---------------------------------------------------------------- proyecto de esterilización
    INSERT INTO public.proyecto_esterilizacion (id_estado_proyecto, nombre, fecha_postulacion, fecha_inicio, fecha_fin, responsable, entidad_financiante, descripcion, observaciones)
    VALUES (ep_ejecucion, 'Proyecto Esterilización QA', DATE '2026-05-01', DATE '2026-09-01', DATE '2026-12-15', 'Responsable Prueba QA', 'Entidad Financiante Prueba QA',
        'Proyecto ficticio para pruebas.', 'Registro ficticio.')
    RETURNING id_proyecto INTO proy;
    INSERT INTO public.animal_esterilizacion (id_proyecto, id_especie, id_rango_etario, codigo, sexo, caracteristicas, sector_origen,
        fecha_esterilizacion, lugar_esterilizacion, observaciones, microchip, estado_registro_nacional)
    VALUES (proy, sp_felino, r_adulto, 'QA-001', 'Hembra', 'Gata tricolor (dato de prueba).', 'Sector Prueba QA',
        DATE '2026-09-20', 'Clínica Prueba QA', 'Intervención ficticia.', '900000000000101', 'Inscrito')
    RETURNING id_animal_esterilizacion INTO ae1;
    INSERT INTO public.animal_esterilizacion (id_proyecto, id_especie, id_rango_etario, codigo, sexo, caracteristicas, sector_origen,
        fecha_esterilizacion, lugar_esterilizacion, observaciones)
    VALUES (proy, sp_canino, r_joven, 'QA-002', 'Macho', 'Perro mestizo (dato de prueba).', 'Sector Prueba QA',
        DATE '2026-09-20', 'Clínica Prueba QA', 'Intervención ficticia.')
    RETURNING id_animal_esterilizacion INTO ae2;
    INSERT INTO public.esterilizacion_profesional (id_animal_esterilizacion, id_profesional, funcion) VALUES
        (ae1, pr1, 'Cirujano'), (ae1, pr2, 'Asistente'), (ae2, pr1, 'Cirujano');

    RAISE NOTICE 'Datos ficticios cargados: 5 animales, 2 hogares, 2 adoptantes, 2 profesionales, 3 gastos y 1 proyecto.';
END
$qa$;

COMMIT;
