// Reglas de entrada del registro de adopciones (puras, probadas en tests/).
import { todayISO } from '../../core/format.js';
import { validateAdoption } from './logic.js';

export function validateAdoptionInput(v, animal, fechaIngresoHogar) {
    const e = validateAdoption(v, { fechaIngresoHogar });
    if (!e.fecha && v.fecha > todayISO()) e.fecha = 'La fecha de adopción no puede ser futura.';
    if (!e.fecha && animal && v.fecha < animal.fecha_rescate) e.fecha = 'La fecha de adopción no puede ser anterior al rescate del animal.';
    return e;
}
