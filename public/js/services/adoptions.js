// Adoptantes y adopciones. Basado en frontend/js/api/adoptions.js del sistema original.
// Las adopciones se registran solo mediante la RPC registrar_adopcion, que valida las reglas
// de negocio y actualiza el estado del animal y su historial en una transacción.
import { supabase } from '../config/supabase-client.js';

const ADOPTER_COLUMNS = 'id_adoptante, nombre, rut, telefono, email, direccion, edad, ocupacion, observaciones';
const ADOPTER_EDITABLE = ['nombre', 'rut', 'telefono', 'email', 'direccion', 'edad', 'ocupacion', 'observaciones'];

const ADOPTION_COLUMNS = `
    id_adopcion, id_animal, id_adoptante, fecha_adopcion, fecha_finalizacion, motivo_finalizacion, observaciones,
    estado:estado_adopcion!fk_adopcion_estado(nombre),
    animal:animal!fk_adopcion_animal(id_animal, nombre, estado:estado!fk_animal_estado_actual(nombre_estado)),
    adoptante:adoptante!fk_adopcion_adoptante(id_adoptante, nombre, rut)`;

const pick = (values, columns) => Object.fromEntries(columns.filter((c) => Object.hasOwn(values, c)).map((c) => [c, values[c]]));

export async function listAdopters() {
    const { data, error } = await supabase.from('adoptante').select(ADOPTER_COLUMNS).order('nombre');
    if (error) throw error;
    return data;
}

export async function getAdopter(id) {
    const { data, error } = await supabase.from('adoptante').select(ADOPTER_COLUMNS).eq('id_adoptante', id).maybeSingle();
    if (error) throw error;
    return data;
}

export async function createAdopter(values) {
    const { data, error } = await supabase.from('adoptante').insert(pick(values, ADOPTER_EDITABLE)).select(ADOPTER_COLUMNS).single();
    if (error) throw error;
    return data;
}

export async function updateAdopter(id, values) {
    const { error } = await supabase.from('adoptante').update(pick(values, ADOPTER_EDITABLE)).eq('id_adoptante', id);
    if (error) throw error;
}

export async function listAdoptions() {
    const { data, error } = await supabase.from('adopcion').select(ADOPTION_COLUMNS)
        .order('fecha_adopcion', { ascending: false }).order('id_adopcion', { ascending: false });
    if (error) throw error;
    return data;
}

/** Ids de animales con una adopción vigente (fecha_finalizacion nula). */
export async function activeAdoptionAnimalIds() {
    const { data, error } = await supabase.from('adopcion').select('id_animal').is('fecha_finalizacion', null);
    if (error) throw error;
    return new Set(data.map((r) => r.id_animal));
}

/** Permanencia activa en hogar temporal: la fecha de adopción no puede ser anterior a su ingreso. */
export async function activeStays() {
    const { data, error } = await supabase.from('permanencia_animal_hogar').select('id_animal, fecha_ingreso').is('fecha_salida', null);
    if (error) throw error;
    return new Map(data.map((r) => [r.id_animal, r.fecha_ingreso]));
}

export async function registerAdoption({ idAnimal, idAdoptante, fecha, observaciones }) {
    const { data, error } = await supabase.rpc('registrar_adopcion', {
        p_id_animal: idAnimal,
        p_id_adoptante: idAdoptante,
        p_fecha_adopcion: fecha,
        p_observaciones: observaciones,
    });
    if (error) throw error;
    return data; // id_adopcion
}
