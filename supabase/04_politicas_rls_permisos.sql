-- ========================================================================
-- PROTOTIPO ACADÉMICO · Taller de Diseño de Sistemas
-- Base de datos del Sistema Web de Gestión de Rescate y Adopción Animal
-- Script 04: Políticas RLS, permisos y Storage
-- ========================================================================
-- Origen: supabase/schema.sql del repositorio (backend v1.1 con los scripts de seguridad 01 a 14). Storage: supabase/infrastructure.sql.
-- Contenido: 88 políticas RLS, permisos por tabla, columna, secuencia y función,
-- privilegios por defecto, bucket privado fotos-animales y sus 4 políticas.
-- Requiere los scripts 01 y 02 (las políticas usan public.es_usuario_activo()).
--
-- Ajuste necesario: el volcado original solo contiene GRANT. En un proyecto nuevo, los
-- privilegios por defecto de Supabase otorgan ALL a anon y authenticated sobre cada tabla
-- y función creada, por lo que primero se revocan (equivale a los scripts de seguridad
-- 01 y 09 del proyecto original) y luego se aplican los permisos exactos del volcado.
-- ========================================================================

BEGIN;

-- Paso 1. Partir sin privilegios para anon y authenticated (scripts de seguridad 01 y 09).
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- Paso 2. Permisos exactos del volcado original (esquema, tablas, columnas, secuencias y funciones).
-- Permisos. Las RPC y Edge Functions escriben con privilegios propios; el navegador (authenticated)
-- solo recibe SELECT y la escritura mínima por tabla/columna. anon tiene SELECT, pero RLS no le devuelve filas.
GRANT USAGE ON SCHEMA "public" TO "postgres";

GRANT USAGE ON SCHEMA "public" TO "anon";

GRANT USAGE ON SCHEMA "public" TO "authenticated";

GRANT USAGE ON SCHEMA "public" TO "service_role";

-- Funciones: se revoca el acceso por defecto (PUBLIC) y se concede EXECUTE solo a quien corresponde.
REVOKE ALL ON FUNCTION "public"."_cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."_cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."activar_usuario"("p_id_usuario" "uuid") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."activar_usuario"("p_id_usuario" "uuid") TO "authenticated";

GRANT ALL ON FUNCTION "public"."activar_usuario"("p_id_usuario" "uuid") TO "service_role";

REVOKE ALL ON FUNCTION "public"."actualizar_mi_nombre"("p_nombre" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."actualizar_mi_nombre"("p_nombre" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."actualizar_mi_nombre"("p_nombre" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."asignar_gasto_animal"("p_id_gasto" bigint, "p_id_animal" bigint, "p_monto_asignado" bigint) FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."asignar_gasto_animal"("p_id_gasto" bigint, "p_id_animal" bigint, "p_monto_asignado" bigint) TO "authenticated";

GRANT ALL ON FUNCTION "public"."asignar_gasto_animal"("p_id_gasto" bigint, "p_id_animal" bigint, "p_monto_asignado" bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."cambiar_estado_animal"("p_id_animal" bigint, "p_id_nuevo_estado" bigint, "p_motivo_cambio" "text", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."cambiar_hogar_temporal"("p_id_animal" bigint, "p_id_nuevo_hogar" bigint, "p_fecha_cambio" "date", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."cambiar_hogar_temporal"("p_id_animal" bigint, "p_id_nuevo_hogar" bigint, "p_fecha_cambio" "date", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."cambiar_hogar_temporal"("p_id_animal" bigint, "p_id_nuevo_hogar" bigint, "p_fecha_cambio" "date", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."crear_usuario_publico"() FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."crear_usuario_publico"() TO "service_role";

GRANT ALL ON FUNCTION "public"."crear_usuario_publico"() TO "supabase_auth_admin";

REVOKE ALL ON FUNCTION "public"."desactivar_usuario"("p_id_usuario" "uuid") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."desactivar_usuario"("p_id_usuario" "uuid") TO "authenticated";

GRANT ALL ON FUNCTION "public"."desactivar_usuario"("p_id_usuario" "uuid") TO "service_role";

REVOKE ALL ON FUNCTION "public"."es_usuario_activo"() FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."es_usuario_activo"() TO "authenticated";

GRANT ALL ON FUNCTION "public"."es_usuario_activo"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."finalizar_hogar_temporal"("p_id_animal" bigint, "p_fecha_salida" "date", "p_id_nuevo_estado" bigint, "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."finalizar_hogar_temporal"("p_id_animal" bigint, "p_fecha_salida" "date", "p_id_nuevo_estado" bigint, "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."finalizar_hogar_temporal"("p_id_animal" bigint, "p_fecha_salida" "date", "p_id_nuevo_estado" bigint, "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."ingresar_hogar_temporal"("p_id_animal" bigint, "p_id_hogar" bigint, "p_fecha_ingreso" "date", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."ingresar_hogar_temporal"("p_id_animal" bigint, "p_id_hogar" bigint, "p_fecha_ingreso" "date", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."ingresar_hogar_temporal"("p_id_animal" bigint, "p_id_hogar" bigint, "p_fecha_ingreso" "date", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."listar_usuarias"() FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."listar_usuarias"() TO "authenticated";

GRANT ALL ON FUNCTION "public"."listar_usuarias"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."quitar_profesional_esterilizacion"("p_id_esterilizacion_profesional" bigint) FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."quitar_profesional_esterilizacion"("p_id_esterilizacion_profesional" bigint) TO "authenticated";

GRANT ALL ON FUNCTION "public"."quitar_profesional_esterilizacion"("p_id_esterilizacion_profesional" bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."registrar_adopcion"("p_id_animal" bigint, "p_id_adoptante" bigint, "p_fecha_adopcion" "date", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."registrar_adopcion"("p_id_animal" bigint, "p_id_adoptante" bigint, "p_fecha_adopcion" "date", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."registrar_adopcion"("p_id_animal" bigint, "p_id_adoptante" bigint, "p_fecha_adopcion" "date", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."registrar_animal"("p_id_especie" bigint, "p_id_rango_etario" bigint, "p_nombre" character varying, "p_sexo" character varying, "p_tamano" character varying, "p_fecha_nacimiento" "date", "p_fecha_rescate" "date", "p_lugar_rescate" character varying, "p_caracteristicas" "text", "p_personalidad" "text", "p_historia_rescate" "text", "p_observaciones" "text", "p_microchip" character varying, "p_estado_registro_nacional" character varying, "p_estado_esterilizacion" character varying) FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."registrar_animal"("p_id_especie" bigint, "p_id_rango_etario" bigint, "p_nombre" character varying, "p_sexo" character varying, "p_tamano" character varying, "p_fecha_nacimiento" "date", "p_fecha_rescate" "date", "p_lugar_rescate" character varying, "p_caracteristicas" "text", "p_personalidad" "text", "p_historia_rescate" "text", "p_observaciones" "text", "p_microchip" character varying, "p_estado_registro_nacional" character varying, "p_estado_esterilizacion" character varying) TO "authenticated";

GRANT ALL ON FUNCTION "public"."registrar_animal"("p_id_especie" bigint, "p_id_rango_etario" bigint, "p_nombre" character varying, "p_sexo" character varying, "p_tamano" character varying, "p_fecha_nacimiento" "date", "p_fecha_rescate" "date", "p_lugar_rescate" character varying, "p_caracteristicas" "text", "p_personalidad" "text", "p_historia_rescate" "text", "p_observaciones" "text", "p_microchip" character varying, "p_estado_registro_nacional" character varying, "p_estado_esterilizacion" character varying) TO "service_role";

REVOKE ALL ON FUNCTION "public"."registrar_archivo"("p_id_categoria_archivo" bigint, "p_nombre_archivo" character varying, "p_nombre_original" character varying, "p_mime_type" character varying, "p_id_externo" character varying, "p_fecha_documento" "date", "p_descripcion" "text", "p_tipo_contexto" character varying, "p_id_contexto" bigint) FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."registrar_archivo"("p_id_categoria_archivo" bigint, "p_nombre_archivo" character varying, "p_nombre_original" character varying, "p_mime_type" character varying, "p_id_externo" character varying, "p_fecha_documento" "date", "p_descripcion" "text", "p_tipo_contexto" character varying, "p_id_contexto" bigint) TO "authenticated";

GRANT ALL ON FUNCTION "public"."registrar_archivo"("p_id_categoria_archivo" bigint, "p_nombre_archivo" character varying, "p_nombre_original" character varying, "p_mime_type" character varying, "p_id_externo" character varying, "p_fecha_documento" "date", "p_descripcion" "text", "p_tipo_contexto" character varying, "p_id_contexto" bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."registrar_devolucion"("p_id_adopcion" bigint, "p_fecha_devolucion" "date", "p_id_nuevo_estado" bigint, "p_motivo" "text", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."registrar_devolucion"("p_id_adopcion" bigint, "p_fecha_devolucion" "date", "p_id_nuevo_estado" bigint, "p_motivo" "text", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."registrar_devolucion"("p_id_adopcion" bigint, "p_fecha_devolucion" "date", "p_id_nuevo_estado" bigint, "p_motivo" "text", "p_observaciones" "text") TO "service_role";

REVOKE ALL ON FUNCTION "public"."registrar_seguimiento"("p_id_adopcion" bigint, "p_fecha" "date", "p_medio_contacto" character varying, "p_situacion_animal" "text", "p_observaciones" "text") FROM PUBLIC;

GRANT ALL ON FUNCTION "public"."registrar_seguimiento"("p_id_adopcion" bigint, "p_fecha" "date", "p_medio_contacto" character varying, "p_situacion_animal" "text", "p_observaciones" "text") TO "authenticated";

GRANT ALL ON FUNCTION "public"."registrar_seguimiento"("p_id_adopcion" bigint, "p_fecha" "date", "p_medio_contacto" character varying, "p_situacion_animal" "text", "p_observaciones" "text") TO "service_role";

GRANT SELECT ON TABLE "public"."adopcion" TO "anon";

GRANT SELECT ON TABLE "public"."adopcion" TO "authenticated";

GRANT ALL ON TABLE "public"."adopcion" TO "service_role";

GRANT SELECT ON TABLE "public"."adopcion_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."adopcion_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."adopcion_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."adopcion_archivo_id_adopcion_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."adopcion_archivo_id_adopcion_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."adopcion_archivo_id_adopcion_archivo_seq" TO "service_role";

GRANT ALL ON SEQUENCE "public"."adopcion_id_adopcion_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."adopcion_id_adopcion_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."adopcion_id_adopcion_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."adoptante" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."adoptante" TO "authenticated";

GRANT ALL ON TABLE "public"."adoptante" TO "service_role";

GRANT ALL ON SEQUENCE "public"."adoptante_id_adoptante_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."adoptante_id_adoptante_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."adoptante_id_adoptante_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."animal" TO "anon";

GRANT SELECT ON TABLE "public"."animal" TO "authenticated";

-- Solo columnas descriptivas: estado, activo y carpeta Drive se modifican únicamente por RPC o Edge Function.
GRANT UPDATE(nombre, id_especie, id_rango_etario, sexo, "tamaño", fecha_nacimiento, fecha_rescate, lugar_rescate, caracteristicas, personalidad, historia_rescate, observaciones, microchip, estado_registro_nacional, estado_esterilizacion, foto_principal_path) ON TABLE "public"."animal" TO "authenticated";

GRANT ALL ON TABLE "public"."animal" TO "service_role";

GRANT SELECT ON TABLE "public"."animal_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."animal_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."animal_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."animal_archivo_id_animal_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."animal_archivo_id_animal_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."animal_archivo_id_animal_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."animal_esterilizacion" TO "anon";

GRANT SELECT ON TABLE "public"."animal_esterilizacion" TO "authenticated";

GRANT INSERT(id_proyecto, codigo, id_especie, id_rango_etario, sexo, fecha_nacimiento, caracteristicas, sector_origen, fecha_esterilizacion, lugar_esterilizacion, microchip, estado_registro_nacional, observaciones) ON TABLE "public"."animal_esterilizacion" TO "authenticated";

GRANT UPDATE(codigo, id_especie, id_rango_etario, sexo, fecha_nacimiento, caracteristicas, sector_origen, fecha_esterilizacion, lugar_esterilizacion, microchip, estado_registro_nacional, observaciones) ON TABLE "public"."animal_esterilizacion" TO "authenticated";

GRANT ALL ON TABLE "public"."animal_esterilizacion" TO "service_role";

GRANT ALL ON SEQUENCE "public"."animal_esterilizacion_id_animal_esterilizacion_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."animal_esterilizacion_id_animal_esterilizacion_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."animal_esterilizacion_id_animal_esterilizacion_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."animal_gasto" TO "anon";

GRANT SELECT ON TABLE "public"."animal_gasto" TO "authenticated";

GRANT ALL ON TABLE "public"."animal_gasto" TO "service_role";

GRANT ALL ON SEQUENCE "public"."animal_gasto_id_animal_gasto_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."animal_gasto_id_animal_gasto_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."animal_gasto_id_animal_gasto_seq" TO "service_role";

GRANT ALL ON SEQUENCE "public"."animal_id_animal_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."animal_id_animal_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."animal_id_animal_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."archivo" TO "anon";

GRANT SELECT ON TABLE "public"."archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."archivo_id_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."archivo_id_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."archivo_id_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."atencion_sanitaria" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."atencion_sanitaria" TO "authenticated";

GRANT ALL ON TABLE "public"."atencion_sanitaria" TO "service_role";

GRANT ALL ON SEQUENCE "public"."atencion_sanitaria_id_atencion_sanitaria_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."atencion_sanitaria_id_atencion_sanitaria_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."atencion_sanitaria_id_atencion_sanitaria_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."categoria_archivo" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."categoria_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."categoria_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."categoria_archivo_id_categoria_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."categoria_archivo_id_categoria_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."categoria_archivo_id_categoria_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."categoria_gasto" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."categoria_gasto" TO "authenticated";

GRANT ALL ON TABLE "public"."categoria_gasto" TO "service_role";

GRANT ALL ON SEQUENCE "public"."categoria_gasto_id_categoria_gasto_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."categoria_gasto_id_categoria_gasto_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."categoria_gasto_id_categoria_gasto_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."especie" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."especie" TO "authenticated";

GRANT ALL ON TABLE "public"."especie" TO "service_role";

GRANT ALL ON SEQUENCE "public"."especie_id_especie_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."especie_id_especie_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."especie_id_especie_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."estado" TO "anon";

GRANT SELECT ON TABLE "public"."estado" TO "authenticated";

GRANT UPDATE(descripcion) ON TABLE "public"."estado" TO "authenticated";

GRANT ALL ON TABLE "public"."estado" TO "service_role";

GRANT SELECT ON TABLE "public"."estado_adopcion" TO "anon";

GRANT SELECT ON TABLE "public"."estado_adopcion" TO "authenticated";

GRANT UPDATE(descripcion) ON TABLE "public"."estado_adopcion" TO "authenticated";

GRANT ALL ON TABLE "public"."estado_adopcion" TO "service_role";

GRANT ALL ON SEQUENCE "public"."estado_adopcion_id_estado_adopcion_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."estado_adopcion_id_estado_adopcion_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."estado_adopcion_id_estado_adopcion_seq" TO "service_role";

GRANT ALL ON SEQUENCE "public"."estado_id_estado_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."estado_id_estado_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."estado_id_estado_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."estado_proyecto" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."estado_proyecto" TO "authenticated";

GRANT ALL ON TABLE "public"."estado_proyecto" TO "service_role";

GRANT ALL ON SEQUENCE "public"."estado_proyecto_id_estado_proyecto_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."estado_proyecto_id_estado_proyecto_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."estado_proyecto_id_estado_proyecto_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."esterilizacion_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."esterilizacion_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."esterilizacion_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."esterilizacion_archivo_id_esterilizacion_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."esterilizacion_archivo_id_esterilizacion_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."esterilizacion_archivo_id_esterilizacion_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."esterilizacion_profesional" TO "anon";

GRANT SELECT ON TABLE "public"."esterilizacion_profesional" TO "authenticated";

GRANT INSERT(id_animal_esterilizacion, id_profesional, funcion) ON TABLE "public"."esterilizacion_profesional" TO "authenticated";

GRANT UPDATE(funcion) ON TABLE "public"."esterilizacion_profesional" TO "authenticated";

GRANT ALL ON TABLE "public"."esterilizacion_profesional" TO "service_role";

GRANT ALL ON SEQUENCE "public"."esterilizacion_profesional_id_esterilizacion_profesional_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."esterilizacion_profesional_id_esterilizacion_profesional_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."esterilizacion_profesional_id_esterilizacion_profesional_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."fundacion_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."fundacion_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."fundacion_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."fundacion_archivo_id_fundacion_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."fundacion_archivo_id_fundacion_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."fundacion_archivo_id_fundacion_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."gasto" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."gasto" TO "authenticated";

GRANT ALL ON TABLE "public"."gasto" TO "service_role";

GRANT SELECT ON TABLE "public"."gasto_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."gasto_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."gasto_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."gasto_archivo_id_gasto_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."gasto_archivo_id_gasto_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."gasto_archivo_id_gasto_archivo_seq" TO "service_role";

GRANT ALL ON SEQUENCE "public"."gasto_id_gasto_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."gasto_id_gasto_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."gasto_id_gasto_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."historial_estado" TO "anon";

-- Tabla de proceso: solo lectura para el navegador; la escriben exclusivamente las RPC.
GRANT SELECT ON TABLE "public"."historial_estado" TO "authenticated";

GRANT ALL ON TABLE "public"."historial_estado" TO "service_role";

GRANT ALL ON SEQUENCE "public"."historial_estado_id_historial_estado_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."historial_estado_id_historial_estado_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."historial_estado_id_historial_estado_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."hogar_temporal" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."hogar_temporal" TO "authenticated";

GRANT ALL ON TABLE "public"."hogar_temporal" TO "service_role";

GRANT ALL ON SEQUENCE "public"."hogar_temporal_id_hogar_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."hogar_temporal_id_hogar_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."hogar_temporal_id_hogar_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."permanencia_animal_hogar" TO "anon";

GRANT SELECT ON TABLE "public"."permanencia_animal_hogar" TO "authenticated";

GRANT ALL ON TABLE "public"."permanencia_animal_hogar" TO "service_role";

GRANT ALL ON SEQUENCE "public"."permanencia_animal_hogar_id_permanencia_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."permanencia_animal_hogar_id_permanencia_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."permanencia_animal_hogar_id_permanencia_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."profesional" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."profesional" TO "authenticated";

GRANT ALL ON TABLE "public"."profesional" TO "service_role";

GRANT ALL ON SEQUENCE "public"."profesional_id_profesional_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."profesional_id_profesional_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."profesional_id_profesional_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."proyecto_archivo" TO "anon";

GRANT SELECT ON TABLE "public"."proyecto_archivo" TO "authenticated";

GRANT ALL ON TABLE "public"."proyecto_archivo" TO "service_role";

GRANT ALL ON SEQUENCE "public"."proyecto_archivo_id_proyecto_archivo_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."proyecto_archivo_id_proyecto_archivo_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."proyecto_archivo_id_proyecto_archivo_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."proyecto_esterilizacion" TO "anon";

GRANT SELECT ON TABLE "public"."proyecto_esterilizacion" TO "authenticated";

GRANT INSERT(id_estado_proyecto, nombre, fecha_postulacion, fecha_inicio, fecha_fin, responsable, entidad_financiante, descripcion, observaciones) ON TABLE "public"."proyecto_esterilizacion" TO "authenticated";

GRANT UPDATE(id_estado_proyecto, nombre, fecha_postulacion, fecha_inicio, fecha_fin, responsable, entidad_financiante, descripcion, observaciones) ON TABLE "public"."proyecto_esterilizacion" TO "authenticated";

GRANT ALL ON TABLE "public"."proyecto_esterilizacion" TO "service_role";

GRANT ALL ON SEQUENCE "public"."proyecto_esterilizacion_id_proyecto_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."proyecto_esterilizacion_id_proyecto_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."proyecto_esterilizacion_id_proyecto_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."rango_etario" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."rango_etario" TO "authenticated";

GRANT ALL ON TABLE "public"."rango_etario" TO "service_role";

GRANT ALL ON SEQUENCE "public"."rango_etario_id_rango_etario_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."rango_etario_id_rango_etario_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."rango_etario_id_rango_etario_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."seguimiento" TO "anon";

GRANT SELECT ON TABLE "public"."seguimiento" TO "authenticated";

GRANT ALL ON TABLE "public"."seguimiento" TO "service_role";

GRANT ALL ON SEQUENCE "public"."seguimiento_id_seguimiento_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."seguimiento_id_seguimiento_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."seguimiento_id_seguimiento_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."tipo_atencion_sanitaria" TO "anon";

GRANT SELECT,INSERT,UPDATE ON TABLE "public"."tipo_atencion_sanitaria" TO "authenticated";

GRANT ALL ON TABLE "public"."tipo_atencion_sanitaria" TO "service_role";

GRANT ALL ON SEQUENCE "public"."tipo_atencion_sanitaria_id_tipo_atencion_seq" TO "anon";

GRANT ALL ON SEQUENCE "public"."tipo_atencion_sanitaria_id_tipo_atencion_seq" TO "authenticated";

GRANT ALL ON SEQUENCE "public"."tipo_atencion_sanitaria_id_tipo_atencion_seq" TO "service_role";

GRANT SELECT ON TABLE "public"."usuario" TO "anon";

GRANT SELECT ON TABLE "public"."usuario" TO "authenticated";

GRANT ALL ON TABLE "public"."usuario" TO "service_role";

-- Paso 3. Privilegios por defecto del volcado original.
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" REVOKE ALL ON FUNCTIONS FROM PUBLIC;

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";

-- Script de seguridad 01: las funciones que se creen en el futuro no quedan ejecutables por anon.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
    REVOKE EXECUTE ON FUNCTIONS FROM anon;

-- Paso 4. Políticas RLS (el RLS ya quedó habilitado en el script 01).
-- Políticas RLS: todas exigen es_usuario_activo() y se aplican solo al rol authenticated.
-- anon no tiene políticas, por lo que no ve ni modifica ninguna fila. No existen políticas DELETE.
-- Qué columnas puede escribir cada tabla lo limitan además los GRANT del final (script de seguridad 09).
CREATE POLICY "Usuarios activos pueden actualizar adopciones" ON "public"."adopcion" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar adoptantes" ON "public"."adoptante" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar animales" ON "public"."animal" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar animales de esterilización" ON "public"."animal_esterilizacion" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos" ON "public"."archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de adopciones" ON "public"."adopcion_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de animales" ON "public"."animal_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de esterilizaciones" ON "public"."esterilizacion_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de fundación" ON "public"."fundacion_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de gastos" ON "public"."gasto_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar archivos de proyectos" ON "public"."proyecto_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar asignaciones de gasto" ON "public"."animal_gasto" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar atenciones sanitarias" ON "public"."atencion_sanitaria" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar categorías de archivo" ON "public"."categoria_archivo" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar categorías de gasto" ON "public"."categoria_gasto" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar especies" ON "public"."especie" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar estados" ON "public"."estado" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar estados de adopción" ON "public"."estado_adopcion" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar estados de proyecto" ON "public"."estado_proyecto" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar gastos" ON "public"."gasto" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar historial de estados" ON "public"."historial_estado" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar hogares temporales" ON "public"."hogar_temporal" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar permanencias" ON "public"."permanencia_animal_hogar" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar profesionales" ON "public"."profesional" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar profesionales de esterilizac" ON "public"."esterilizacion_profesional" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar proyectos de esterilización" ON "public"."proyecto_esterilizacion" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar rangos etarios" ON "public"."rango_etario" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar seguimientos" ON "public"."seguimiento" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden actualizar tipos de atención sanitaria" ON "public"."tipo_atencion_sanitaria" FOR UPDATE TO "authenticated" USING ("public"."es_usuario_activo"()) WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar adopciones" ON "public"."adopcion" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar adoptantes" ON "public"."adoptante" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar animales" ON "public"."animal" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar animales de esterilización" ON "public"."animal_esterilizacion" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos" ON "public"."archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de adopciones" ON "public"."adopcion_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de animales" ON "public"."animal_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de esterilizaciones" ON "public"."esterilizacion_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de fundación" ON "public"."fundacion_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de gastos" ON "public"."gasto_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar archivos de proyectos" ON "public"."proyecto_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar asignaciones de gasto" ON "public"."animal_gasto" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar atenciones sanitarias" ON "public"."atencion_sanitaria" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar categorías de archivo" ON "public"."categoria_archivo" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar categorías de gasto" ON "public"."categoria_gasto" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar especies" ON "public"."especie" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar estados" ON "public"."estado" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar estados de adopción" ON "public"."estado_adopcion" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar estados de proyecto" ON "public"."estado_proyecto" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar gastos" ON "public"."gasto" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar historial de estados" ON "public"."historial_estado" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar hogares temporales" ON "public"."hogar_temporal" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar permanencias" ON "public"."permanencia_animal_hogar" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar profesionales" ON "public"."profesional" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar profesionales de esterilizaci" ON "public"."esterilizacion_profesional" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar proyectos de esterilización" ON "public"."proyecto_esterilizacion" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar rangos etarios" ON "public"."rango_etario" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar seguimientos" ON "public"."seguimiento" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar tipos de atención sanitaria" ON "public"."tipo_atencion_sanitaria" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden consultar usuarios" ON "public"."usuario" FOR SELECT TO "authenticated" USING ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar adopciones" ON "public"."adopcion" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar adoptantes" ON "public"."adoptante" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar animales" ON "public"."animal" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar animales de esterilización" ON "public"."animal_esterilizacion" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos" ON "public"."archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de adopciones" ON "public"."adopcion_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de animales" ON "public"."animal_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de esterilizaciones" ON "public"."esterilizacion_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de fundación" ON "public"."fundacion_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de gastos" ON "public"."gasto_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar archivos de proyectos" ON "public"."proyecto_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar asignaciones de gasto" ON "public"."animal_gasto" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar atenciones sanitarias" ON "public"."atencion_sanitaria" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar categorías de archivo" ON "public"."categoria_archivo" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar categorías de gasto" ON "public"."categoria_gasto" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar especies" ON "public"."especie" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar estados" ON "public"."estado" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar estados de adopción" ON "public"."estado_adopcion" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar estados de proyecto" ON "public"."estado_proyecto" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar gastos" ON "public"."gasto" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar historial de estados" ON "public"."historial_estado" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar hogares temporales" ON "public"."hogar_temporal" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar permanencias" ON "public"."permanencia_animal_hogar" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar profesionales" ON "public"."profesional" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar profesionales de esterilizaci" ON "public"."esterilizacion_profesional" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar proyectos de esterilización" ON "public"."proyecto_esterilizacion" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar rangos etarios" ON "public"."rango_etario" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar seguimientos" ON "public"."seguimiento" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

CREATE POLICY "Usuarios activos pueden insertar tipos de atención sanitaria" ON "public"."tipo_atencion_sanitaria" FOR INSERT TO "authenticated" WITH CHECK ("public"."es_usuario_activo"());

-- Paso 5. Supabase Storage: bucket privado para la fotografía principal del animal.
-- ============================================================
-- 2. STORAGE - FOTOS PRINCIPALES DE ANIMALES
-- ============================================================
--
-- Bucket privado destinado exclusivamente a la fotografía
-- principal optimizada de cada animal.
--
-- Estructura esperada:
-- animales/{id_animal}/principal.webp
--
-- Tamaño máximo por archivo: 2 MB (2097152 bytes)
-- Formatos permitidos: JPEG, PNG y WebP
-- ============================================================
INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'fotos-animales',
    'fotos-animales',
    false,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- ============================================================
-- POLÍTICAS DE STORAGE
-- ============================================================
-- Visualización:
-- Solo usuarios autenticados y activos pueden acceder
-- a las fotografías del bucket.
CREATE POLICY "Usuarios activos pueden ver fotos animales"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'fotos-animales'
    AND public.es_usuario_activo()
);

-- Subida:
-- Solo usuarios autenticados y activos.
-- Los archivos deben encontrarse dentro de animales/.
CREATE POLICY "Usuarios activos pueden subir fotos animales"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'fotos-animales'
    AND public.es_usuario_activo()
    AND (storage.foldername(name))[1] = 'animales'
);

-- Actualización:
-- Permite reemplazar/actualizar fotografías existentes
-- únicamente dentro de animales/.
CREATE POLICY "Usuarios activos pueden actualizar fotos animales"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'fotos-animales'
    AND public.es_usuario_activo()
    AND (storage.foldername(name))[1] = 'animales'
)
WITH CHECK (
    bucket_id = 'fotos-animales'
    AND public.es_usuario_activo()
    AND (storage.foldername(name))[1] = 'animales'
);

-- Eliminación:
-- Se permite eliminar objetos físicos de Storage cuando sea
-- necesario reemplazar o gestionar una fotografía.
-- Esto NO implica eliminar el registro histórico del animal.
CREATE POLICY "Usuarios activos pueden eliminar fotos animales"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'fotos-animales'
    AND public.es_usuario_activo()
    AND (storage.foldername(name))[1] = 'animales'
);

COMMIT;
