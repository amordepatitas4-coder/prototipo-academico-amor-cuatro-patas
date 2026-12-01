// Catálogos de la base de datos (solo lectura). Basado en frontend/js/api/catalogs.js del sistema original.
// Se cargan una vez por sesión y alimentan las listas desplegables: el usuario selecciona
// valores existentes en lugar de escribirlos (evita errores de digitación).
import { supabase } from '../config/supabase-client.js';

const META = {
    estado: { table: 'estado', columns: 'id:id_estado, nombre:nombre_estado, activo', order: 'id_estado' },
    especie: { table: 'especie', columns: 'id:id_especie, nombre, activo', order: 'nombre' },
    rango_etario: { table: 'rango_etario', columns: 'id:id_rango_etario, nombre, edad_min_meses, edad_max_meses, activo', order: 'edad_min_meses' },
    tipo_atencion_sanitaria: { table: 'tipo_atencion_sanitaria', columns: 'id:id_tipo_atencion, nombre, activo', order: 'nombre' },
    estado_adopcion: { table: 'estado_adopcion', columns: 'id:id_estado_adopcion, nombre, activo', order: 'id_estado_adopcion' },
    categoria_gasto: { table: 'categoria_gasto', columns: 'id:id_categoria_gasto, nombre, activo', order: 'nombre' },
};

const cache = new Map();

export async function loadCatalog(name) {
    if (!cache.has(name)) {
        const m = META[name];
        const promise = supabase.from(m.table).select(m.columns).order(m.order).then(({ data, error }) => {
            if (error) { cache.delete(name); throw error; }
            return data;
        });
        cache.set(name, promise);
    }
    return cache.get(name);
}

export async function loadCatalogs(names) {
    const values = await Promise.all(names.map(loadCatalog));
    return Object.fromEntries(names.map((n, i) => [n, values[i]]));
}

export function clearCatalogs() { cache.clear(); }

/** Opciones activas, conservando la ya seleccionada aunque esté desactivada (regla del sistema original). */
export function selectable(rows, selectedId = null) {
    return rows.filter((r) => r.activo || String(r.id) === String(selectedId)).map((r) => ({ value: r.id, label: r.nombre }));
}

export const idByName = (rows, nombre) => rows.find((r) => r.nombre === nombre)?.id ?? null;
