// Semana 7 (Nielsen: control y libertad; reconocer antes que recordar).
// Los filtros de cada listado se reflejan en la dirección (#/admin/animales?estado=3) con el router
// existente, de modo que el botón Atrás y el enlace «Volver al listado» recuperan la misma búsqueda.
// Se guardan solo en memoria durante la sesión de la página: no son datos ni preferencias persistentes.
import { buildHash } from './router.js';

const lastList = new Map();

/** Copia a los campos del formulario de filtros los valores presentes en la dirección. */
export function restoreFilters(form, query) {
    for (const el of form.elements) {
        if (!el.name || !query.has(el.name)) continue;
        const value = query.get(el.name);
        if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === value)) continue;
        el.value = value;
    }
}

/** Refleja los filtros actuales en la dirección (sin nueva entrada de historial) y la recuerda. */
export function syncFilters(form, path) {
    const values = Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, String(v).trim()]));
    const hash = buildHash(path, values);
    if (window.location.hash !== hash) history.replaceState(history.state, '', hash);
    lastList.set(path, hash);
    return values;
}

/** Dirección del listado con los últimos filtros usados (o el listado sin filtros). */
export function listHref(path) {
    return lastList.get(path) ?? `#${path}`;
}
