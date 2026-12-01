// Captura y reglas de entrada de gastos y asignaciones (puras, probadas en tests/).
import { todayISO } from '../../core/format.js';
import { validateExpense, validateAllocations, parseAmount } from './logic.js';

/** Filas de asignación del formulario de registro: alloc_animal_N / alloc_monto_N. */
export function collectAllocations(fd) {
    const rows = [];
    for (const [name, value] of fd.entries()) {
        const m = /^alloc_animal_(\d+)$/.exec(name);
        if (m) rows.push({ index: m[1], idAnimal: Number(value) || null, monto: parseAmount(fd.get(`alloc_monto_${m[1]}`)) });
    }
    return rows;
}

export function allocationErrors(total, rows, yaAsignado = 0) {
    const result = validateAllocations(total, rows, yaAsignado);
    const e = {};
    Object.entries(result.rows).forEach(([i, msg]) => {
        const key = /animal/i.test(msg) ? `alloc_animal_${rows[i].index}` : `alloc_monto_${rows[i].index}`;
        e[key] = msg;
    });
    if (result.general) e._form = result.general;
    return e;
}

export function validateExpenseInput(v, minimoAsignado = 0) {
    const e = validateExpense(v, { minimoAsignado });
    if (!e.fecha && v.fecha > todayISO()) e.fecha = 'La fecha del gasto no puede ser futura.';
    if (v.descripcion && v.descripcion.length > 500) e.descripcion = 'Máximo 500 caracteres.';
    return e;
}
