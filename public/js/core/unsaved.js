// Semana 7 (Nielsen: prevención de errores). Aviso al salir de un formulario con cambios sin guardar.
// - Se compara el contenido actual del formulario con el que tenía al abrirse: si no hubo cambios, no se avisa.
// - Tras un guardado exitoso (evento «form:saved» de bindForm) el formulario deja de vigilarse.
// - Solo vigila un formulario a la vez (la vista actual).

let guarded = null; // { form, initial }

/** Serializa pares [nombre, valor] de un formulario. Los archivos se representan por nombre y tamaño. */
export function serializeEntries(entries) {
    const parts = [];
    for (const [name, value] of entries) {
        const text = typeof value === 'object' && value !== null && 'size' in value
            ? (value.size > 0 ? `archivo:${value.name}:${value.size}` : '')
            : String(value);
        parts.push(`${name}=${text}`);
    }
    return parts.join('\u0000');
}

const snapshot = (form) => serializeEntries(new FormData(form).entries());

/** Comienza a vigilar un formulario recién mostrado. */
export function guardForm(form) {
    guarded = { form, initial: snapshot(form) };
    form.addEventListener('form:saved', () => { if (guarded?.form === form) guarded = null; });
}

/** ¿Hay un formulario visible con cambios que no se han guardado? */
export function hasUnsavedChanges() {
    if (!guarded) return false;
    if (!guarded.form.isConnected) { guarded = null; return false; }
    return snapshot(guarded.form) !== guarded.initial;
}

/** Deja de vigilar (la persona confirmó salir sin guardar). */
export function releaseForm() {
    guarded = null;
}
