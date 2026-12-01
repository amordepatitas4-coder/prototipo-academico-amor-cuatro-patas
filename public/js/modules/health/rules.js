// Captura y reglas de entrada de atenciones sanitarias (puras, probadas en tests/).
import { emptyToNull, todayISO } from '../../core/format.js';
import { validateAttention } from '../animals/logic.js';

const toId = (v) => (/^\d+$/.test(String(v ?? '')) ? Number(v) : null);

export function collectAttention(fd) {
    const text = (n) => emptyToNull(fd.get(n));
    return {
        id_animal: toId(fd.get('id_animal')),
        id_tipo_atencion: toId(fd.get('tipo')),
        fecha: text('fecha'),
        veterinario: text('veterinario'),
        tratamiento: text('tratamiento'),
        medicamento: text('medicamento'),
        proximo_control: text('proximo_control'),
        observaciones: text('observaciones'),
    };
}

export function validateAttentionInput(v) {
    const e = validateAttention(v);
    if (!v.id_animal) e.id_animal = 'Selecciona el animal atendido.';
    if (!e.fecha && v.fecha > todayISO()) e.fecha = 'La fecha de la atención no puede ser futura.';
    return e;
}
