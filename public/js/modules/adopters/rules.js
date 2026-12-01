// Reglas de entrada de adoptantes (puras, probadas en tests/).
import { validateAdopter } from '../adoptions/logic.js';

/** Teléfono opcional: dígitos, espacios, +, paréntesis y guiones; entre 8 y 15 dígitos. */
export function phoneError(telefono) {
    if (!telefono) return null;
    if (!/^[0-9+()\s-]+$/.test(telefono)) return 'El teléfono solo puede contener números, espacios, +, paréntesis y guiones.';
    const digits = telefono.replace(/\D/g, '').length;
    if (digits < 8 || digits > 15) return 'El teléfono debe tener entre 8 y 15 dígitos (por ejemplo, +56 9 1234 5678).';
    return null;
}

export function validateAdopterInput(v, existing, currentId) {
    const e = validateAdopter(v, existing, currentId);
    const phone = phoneError(v.telefono);
    if (phone && !e.telefono) e.telefono = phone;
    return e;
}
