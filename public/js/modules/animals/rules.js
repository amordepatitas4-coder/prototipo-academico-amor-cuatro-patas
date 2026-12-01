// Reglas de entrada del formulario de animales (puras, probadas en tests/).
import { todayISO } from '../../core/format.js';
import { validateImageFile } from '../../core/images.js';
import { validateAnimal } from './logic.js';

/** Validación del formulario: reglas del sistema original más controles de fecha futura y de la foto. */
export function validateAnimalInput(v, foto) {
    const e = validateAnimal(v);
    const today = todayISO();
    if (!e.fecha_rescate && v.fecha_rescate > today) e.fecha_rescate = 'La fecha de rescate no puede ser futura.';
    if (!e.fecha_nacimiento && v.fecha_nacimiento && v.fecha_nacimiento > today) e.fecha_nacimiento = 'La fecha de nacimiento no puede ser futura.';
    if (foto instanceof File && foto.size > 0) {
        const photoError = validateImageFile(foto);
        if (photoError) e.foto = photoError;
    }
    return e;
}
