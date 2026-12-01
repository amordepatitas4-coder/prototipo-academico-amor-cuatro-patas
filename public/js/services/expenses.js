// Gastos. Basado en frontend/js/api/expenses.js del sistema original.
// El gasto se inserta o edita directamente (GRANT + RLS); la asignación a animales usa la RPC
// asignar_gasto_animal, que impide asignar más que el monto total del gasto.
import { supabase } from '../config/supabase-client.js';

const COLUMNS = `
    id_gasto, id_categoria_gasto, fecha, descripcion, monto, observaciones,
    categoria:categoria_gasto!fk_gasto_categoria(nombre),
    asignaciones:animal_gasto(id_animal_gasto, id_animal, monto_asignado,
        animal:animal!fk_animal_gasto_animal(id_animal, nombre))`;

const EDITABLE = ['fecha', 'id_categoria_gasto', 'descripcion', 'monto', 'observaciones'];
const pick = (v) => Object.fromEntries(EDITABLE.filter((c) => Object.hasOwn(v, c)).map((c) => [c, v[c]]));

export async function listExpenses() {
    const { data, error } = await supabase.from('gasto').select(COLUMNS)
        .order('fecha', { ascending: false }).order('id_gasto', { ascending: false }).limit(1000);
    if (error) throw error;
    return data;
}

export async function getExpense(id) {
    const { data, error } = await supabase.from('gasto').select(COLUMNS).eq('id_gasto', id).maybeSingle();
    if (error) throw error;
    return data;
}

export async function createExpense(values) {
    const { data, error } = await supabase.from('gasto').insert(pick(values)).select('id_gasto').single();
    if (error) throw error;
    return data.id_gasto;
}

export async function updateExpense(id, values) {
    const { error } = await supabase.from('gasto').update(pick(values)).eq('id_gasto', id);
    if (error) throw error;
}

export async function assignExpense(idGasto, idAnimal, monto) {
    const { data, error } = await supabase.rpc('asignar_gasto_animal', {
        p_id_gasto: idGasto, p_id_animal: idAnimal, p_monto_asignado: monto,
    });
    if (error) throw error;
    return data;
}
