-- ========================================================================
-- PROTOTIPO ACADÉMICO · Taller de Diseño de Sistemas
-- Base de datos del Sistema Web de Gestión de Rescate y Adopción Animal
-- Script 03: Triggers y automatizaciones
-- ========================================================================
-- Origen: supabase/infrastructure.sql del repositorio.
-- Contenido: trg_crear_usuario_publico sobre auth.users.
-- Requiere el script 02: ejecuta la función public.crear_usuario_publico().
-- Efecto: cada cuenta creada en Supabase Auth obtiene automáticamente su perfil en public.usuario.
-- ========================================================================

BEGIN;

DROP TRIGGER IF EXISTS trg_crear_usuario_publico ON auth.users;

-- ============================================================
-- 1. TRIGGER DE CREACIÓN DE USUARIO PÚBLICO
-- ============================================================
--
-- Al crearse un usuario en Supabase Auth (auth.users),
-- ejecuta la función public.crear_usuario_publico().
--
-- La función crear_usuario_publico() ya se encuentra
-- respaldada en schema.sql.
-- ============================================================
CREATE TRIGGER trg_crear_usuario_publico
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.crear_usuario_publico();

COMMIT;
