// Atenciones sanitarias. Basado en frontend/js/api/health.js del sistema original.
// La tabla admite INSERT y UPDATE directos para usuarias activas (GRANT + RLS); no existe DELETE.
import { supabase } from '../config/supabase-client.js';

const COLUMNS = `
    id_atencion_sanitaria, id_animal, id_tipo_atencion, fecha, veterinario, tratamiento, medicamento,
    proximo_control, observaciones,
    tipo:tipo_atencion_sanitaria!fk_atencion_sanitaria_tipo(nombre),
    animal:animal!fk_atencion_sanitaria_animal(id_animal, nombre)`;

const FIELDS = ['id_animal', 'id_tipo_atencion', 'fecha', 'veterinario', 'tratamiento', 'medicamento', 'proximo_control', 'observaciones'];
const pick = (v) => Object.fromEntries(FIELDS.filter((f) => Object.hasOwn(v, f)).map((f) => [f, v[f]]));

export async function listAttentions({ idAnimal = null } = {}) {
    let q = supabase.from('atencion_sanitaria').select(COLUMNS)
        .order('fecha', { ascending: false }).order('id_atencion_sanitaria', { ascending: false }).limit(500);
    if (idAnimal) q = q.eq('id_animal', idAnimal);
    const { data, error } = await q;
    if (error) throw error;
    return data;
}

export async function getAttention(id) {
    const { data, error } = await supabase.from('atencion_sanitaria').select(COLUMNS).eq('id_atencion_sanitaria', id).maybeSingle();
    if (error) throw error;
    return data;
}

export async function createAttention(values) {
    const { data, error } = await supabase.from('atencion_sanitaria').insert(pick(values)).select('id_atencion_sanitaria').single();
    if (error) throw error;
    return data.id_atencion_sanitaria;
}

export async function updateAttention(id, values) {
    const { id_animal: _ignored, ...rest } = pick(values); // el animal de una atención no se cambia al editar
    const { error } = await supabase.from('atencion_sanitaria').update(rest).eq('id_atencion_sanitaria', id);
    if (error) throw error;
}
