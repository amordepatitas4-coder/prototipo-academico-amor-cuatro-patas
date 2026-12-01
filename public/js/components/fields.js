// Campos de formulario uniformes: etiqueta asociada, marca de obligatorio, ayuda contextual
// (aria-describedby) y atributos nativos de validación (required, min, max, maxlength).
import { html, raw, options } from './ui.js';

const REQ = html` <span class="required" aria-hidden="true">*</span>`;

/** attrs: atributos HTML propios del prototipo (no datos del usuario), p. ej. 'maxlength="100"'. */
export function field({ label, name, type = 'text', value = '', required = false, help = '', attrs = '', full = false, id = null }) {
    const inputId = id ?? `f-${name}`;
    const helpId = help ? `${inputId}-help` : null;
    return html`
        <div class="field ${full ? 'full' : ''}">
            <label for="${inputId}">${label}${required ? REQ : ''}</label>
            <input id="${inputId}" name="${name}" type="${type}" value="${value ?? ''}"
                ${required ? raw('required') : ''} ${helpId ? raw(`aria-describedby="${helpId}"`) : ''} ${raw(attrs)}>
            ${help ? html`<p class="help" id="${helpId}">${help}</p>` : ''}
        </div>`;
}

export function selectField({ label, name, items, value = '', required = false, help = '', placeholder = 'Selecciona…', attrs = '', full = false }) {
    const inputId = `f-${name}`;
    const helpId = help ? `${inputId}-help` : null;
    return html`
        <div class="field ${full ? 'full' : ''}">
            <label for="${inputId}">${label}${required ? REQ : ''}</label>
            <select id="${inputId}" name="${name}" ${required ? raw('required') : ''}
                ${helpId ? raw(`aria-describedby="${helpId}"`) : ''} ${raw(attrs)}>
                ${options(items, value, { placeholder })}
            </select>
            ${help ? html`<p class="help" id="${helpId}">${help}</p>` : ''}
        </div>`;
}

export function textareaField({ label, name, value = '', help = '', attrs = '', full = true }) {
    const inputId = `f-${name}`;
    const helpId = help ? `${inputId}-help` : null;
    return html`
        <div class="field ${full ? 'full' : ''}">
            <label for="${inputId}">${label}</label>
            <textarea id="${inputId}" name="${name}" ${helpId ? raw(`aria-describedby="${helpId}"`) : ''} ${raw(attrs)}>${value ?? ''}</textarea>
            ${help ? html`<p class="help" id="${helpId}">${help}</p>` : ''}
        </div>`;
}

export const requiredHint = html`<p class="form-hint"><span class="required">*</span> Campo obligatorio.</p>`;

export function formActions(submitLabel, cancelHref) {
    return html`<div class="form-actions">
        <a class="button secondary" href="${cancelHref}">Cancelar</a>
        <button type="submit">${submitLabel}</button>
    </div>`;
}
