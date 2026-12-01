// Acceso a datos de animales. Basado en frontend/js/api/animals.js del sistema original.
// Cambio: se eliminó la creación de carpetas en Google Drive (Edge Function crear-carpeta-animal).
import { supabase } from '../config/supabase-client.js';

export const PHOTO_BUCKET = 'fotos-animales';
export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;   // límite del bucket
export const PHOTO_MAX_SIDE = 1400;

const LIST_COLUMNS = `
    id_animal, nombre, sexo, tamaño, fecha_nacimiento, fecha_rescate, lugar_rescate, microchip,
    estado_registro_nacional, estado_esterilizacion, foto_principal_path, id_estado_actual, id_especie,
    id_rango_etario, fecha_registro,
    estado:estado!fk_animal_estado_actual(nombre_estado),
    especie:especie!fk_animal_especie(nombre),
    rango:rango_etario!fk_animal_rango_etario(nombre)`;

const DETAIL_COLUMNS = `${LIST_COLUMNS}, caracteristicas, personalidad, historia_rescate, observaciones, activo`;

/** Columnas modificables: coinciden con el GRANT UPDATE por columna de la base de datos. */
export const EDITABLE_COLUMNS = [
    'nombre', 'id_especie', 'id_rango_etario', 'sexo', 'tamaño', 'fecha_nacimiento', 'fecha_rescate',
    'lugar_rescate', 'caracteristicas', 'personalidad', 'historia_rescate', 'observaciones',
    'microchip', 'estado_registro_nacional', 'estado_esterilizacion',
];

const raise = (error) => { if (error) throw error; };

export async function listAnimals() {
    const { data, error } = await supabase.from('animal').select(LIST_COLUMNS)
        .eq('activo', true).order('fecha_registro', { ascending: false }).limit(1000);
    raise(error);
    return data;
}

export async function getAnimal(id) {
    const { data, error } = await supabase.from('animal').select(DETAIL_COLUMNS).eq('id_animal', id).maybeSingle();
    raise(error);
    return data;
}

/** RPC registrar_animal: crea el animal con estado «Rescatado» y su primer historial en una transacción. */
export async function registerAnimal(v) {
    const { data, error } = await supabase.rpc('registrar_animal', {
        p_id_especie: v.id_especie,
        p_id_rango_etario: v.id_rango_etario,
        p_nombre: v.nombre,
        p_sexo: v.sexo,
        p_tamano: v.tamaño,
        p_fecha_nacimiento: v.fecha_nacimiento,
        p_fecha_rescate: v.fecha_rescate,
        p_lugar_rescate: v.lugar_rescate,
        p_caracteristicas: v.caracteristicas,
        p_personalidad: v.personalidad,
        p_historia_rescate: v.historia_rescate,
        p_observaciones: v.observaciones,
        p_microchip: v.microchip,
        p_estado_registro_nacional: v.estado_registro_nacional,
        p_estado_esterilizacion: v.estado_esterilizacion,
    });
    raise(error);
    return data; // id_animal generado por la identidad de la tabla
}

export async function updateAnimal(id, values) {
    const patch = {};
    EDITABLE_COLUMNS.forEach((col) => { if (Object.hasOwn(values, col)) patch[col] = values[col]; });
    const { error } = await supabase.from('animal').update(patch).eq('id_animal', id);
    raise(error);
}

export async function getStateHistory(idAnimal) {
    const { data, error } = await supabase.from('historial_estado')
        .select('id_historial_estado, fecha_inicio, fecha_fin, motivo_cambio, estado:estado!fk_historial_estado_estado(nombre_estado)')
        .eq('id_animal', idAnimal).order('fecha_inicio', { ascending: false });
    raise(error);
    return data;
}

// ------------------------------------------------------------ fotografía (Supabase Storage, bucket privado)
export const photoPath = (idAnimal) => `animales/${idAnimal}/principal.webp`;

export async function uploadPhoto(idAnimal, webpBlob) {
    const path = photoPath(idAnimal);
    const { error: uploadError } = await supabase.storage.from(PHOTO_BUCKET)
        .upload(path, webpBlob, { contentType: 'image/webp', upsert: true, cacheControl: '60' });
    raise(uploadError);
    const { error } = await supabase.from('animal').update({ foto_principal_path: path }).eq('id_animal', idAnimal);
    raise(error);
    return path;
}

/** URL firmada temporal (el bucket es privado). Devuelve null si no se pudo firmar. */
export async function signedPhotoUrl(path, expiresIn = 3600) {
    if (!path) return null;
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, expiresIn);
    if (error) { console.warn('[Fotos] No fue posible firmar la URL', error); return null; }
    return data.signedUrl;
}
