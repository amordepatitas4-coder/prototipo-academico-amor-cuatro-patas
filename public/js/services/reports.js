// Datos del panel de indicadores y de los reportes internos (solo lectura, protegidos por RLS).
// Reemplaza los valores fijos de la semana 5 por consultas a la base académica.
import { supabase } from '../config/supabase-client.js';
import { monthRangeISO, todayISO } from '../core/format.js';

const check = ({ data, error, count }) => { if (error) throw error; return count ?? data; };
const headCount = (table, build = (q) => q) => build(supabase.from(table).select('*', { count: 'exact', head: true }));

/** Indicadores del panel administrativo. */
export async function loadDashboard() {
    const { from: desde, to: hasta } = monthRangeISO();
    const today = todayISO();
    const [animals, atenciones, adopcionesActivas, gastosMes, controles] = await Promise.all([
        supabase.from('animal').select('id_animal, estado:estado!fk_animal_estado_actual(nombre_estado)').eq('activo', true).then(check),
        headCount('atencion_sanitaria').then(check),
        headCount('adopcion', (q) => q.is('fecha_finalizacion', null)).then(check),
        supabase.from('gasto').select('monto').gte('fecha', desde).lte('fecha', hasta).then(check),
        supabase.from('atencion_sanitaria')
            .select('id_atencion_sanitaria, proximo_control, animal:animal!fk_atencion_sanitaria_animal(id_animal, nombre), tipo:tipo_atencion_sanitaria!fk_atencion_sanitaria_tipo(nombre)')
            .gte('proximo_control', today).order('proximo_control').limit(5).then(check),
    ]);
    const porEstado = {};
    animals.forEach((a) => { const n = a.estado?.nombre_estado ?? 'Sin estado'; porEstado[n] = (porEstado[n] ?? 0) + 1; });
    return {
        animales: animals.length,
        porEstado,
        atenciones,
        adopcionesActivas,
        gastosMes: gastosMes.reduce((s, g) => s + Number(g.monto), 0),
        controles,
    };
}

/** Reporte de resumen de gestión. */
export async function loadSummary() {
    const [dash, adopciones, gastos] = await Promise.all([
        loadDashboard(),
        supabase.from('adopcion').select('id_adopcion, estado:estado_adopcion!fk_adopcion_estado(nombre)').then(check),
        supabase.from('gasto').select('monto, categoria:categoria_gasto!fk_gasto_categoria(nombre), asignaciones:animal_gasto(monto_asignado)').then(check),
    ]);
    const adopcionesPorEstado = {};
    adopciones.forEach((a) => { const n = a.estado?.nombre ?? '—'; adopcionesPorEstado[n] = (adopcionesPorEstado[n] ?? 0) + 1; });
    const gastosPorCategoria = {};
    let totalGastos = 0;
    let totalAsignado = 0;
    gastos.forEach((g) => {
        const n = g.categoria?.nombre ?? '—';
        gastosPorCategoria[n] = (gastosPorCategoria[n] ?? 0) + Number(g.monto);
        totalGastos += Number(g.monto);
        totalAsignado += g.asignaciones.reduce((s, x) => s + Number(x.monto_asignado), 0);
    });
    return { ...dash, adopcionesPorEstado, gastosPorCategoria, totalGastos, totalAsignado, cantidadGastos: gastos.length };
}

/** Datos para el reporte de pendientes y excepciones. */
export async function loadExceptionData() {
    const [animals, atenciones, adopciones, seguimientos] = await Promise.all([
        supabase.from('animal').select('id_animal, nombre, microchip, estado_esterilizacion, fecha_rescate, estado:estado!fk_animal_estado_actual(nombre_estado)')
            .eq('activo', true).then(check),
        supabase.from('atencion_sanitaria').select('id_animal, fecha, proximo_control').then(check),
        supabase.from('adopcion').select('id_adopcion, id_animal, fecha_adopcion, animal:animal!fk_adopcion_animal(nombre), adoptante:adoptante!fk_adopcion_adoptante(nombre)')
            .is('fecha_finalizacion', null).then(check),
        supabase.from('seguimiento').select('id_adopcion, fecha').then(check),
    ]);
    return { animals, atenciones, adopciones, seguimientos };
}
