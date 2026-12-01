// Adaptado del sistema original: frontend/js/core/ui.js.
// Se conservan las plantillas con escape automático (html, raw, render, options) y setButtonBusy.
// Los toasts y la confirmación se reescribieron sin Bootstrap, con <dialog> nativo,
// para mantener la identidad visual del prototipo de la semana 5.

class SafeHtml {
    constructor(value) { this.value = value; }
    toString() { return this.value; }
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Protección contra XSS: todo dato proveniente de la BD se escapa antes de insertarse en el DOM.
export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

function renderValue(value) {
    if (value === null || value === undefined || value === false) return '';
    if (value instanceof SafeHtml) return value.value;
    if (Array.isArray(value)) return value.map(renderValue).join('');
    return escapeHtml(value);
}

export function html(strings, ...values) {
    let out = strings[0];
    values.forEach((value, i) => { out += renderValue(value) + strings[i + 1]; });
    return new SafeHtml(out);
}

/** Marca un texto como HTML confiable (usar solo con contenido propio). */
export const raw = (value) => new SafeHtml(String(value ?? ''));

/** Opciones de <select>. items: [{ value, label }] o strings. */
export function options(items, selected = '', { placeholder = 'Selecciona…' } = {}) {
    const sel = selected === null || selected === undefined ? '' : String(selected);
    const rows = items.map((item) => (typeof item === 'object' ? item : { value: item, label: item }));
    return html`${placeholder !== null ? html`<option value="">${placeholder}</option>` : ''}${rows.map((r) =>
        html`<option value="${r.value}" ${String(r.value) === sel ? raw('selected') : ''}>${r.label}</option>`)}`;
}

export function render(element, content) {
    element.innerHTML = renderValue(content);
    return element;
}

/** Bloquea solo el botón (nunca los inputs, para no excluirlos de FormData). */
export function setButtonBusy(button, label = 'Procesando…') {
    if (!button) return () => {};
    const previous = { html: button.innerHTML, disabled: button.disabled };
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = renderValue(html`<span class="spinner" aria-hidden="true"></span> <span>${label}</span>`);
    return () => {
        button.innerHTML = previous.html;
        button.disabled = previous.disabled;
        button.removeAttribute('aria-busy');
    };
}

// ------------------------------------------------------------ estados de pantalla
export const loadingState = (text = 'Cargando información…') =>
    html`<div class="state-block" role="status" aria-live="polite"><span class="spinner" aria-hidden="true"></span> ${text}</div>`;

export const emptyState = (title, text = '') =>
    html`<div class="state-block"><strong>${title}</strong>${text ? html`<p>${text}</p>` : ''}</div>`;

export const errorState = (message) =>
    html`<div class="alert alert-danger" role="alert">${message}
        <button type="button" class="secondary small" data-retry>Reintentar</button></div>`;

/** Encabezado de una vista administrativa. */
export function pageHeader(title, subtitle = '', actions = '') {
    return html`<div class="section-heading">
        <div><span class="eyebrow">ÁREA ADMINISTRATIVA</span><h2 tabindex="-1" data-page-title>${title}</h2>
        ${subtitle ? html`<p class="muted">${subtitle}</p>` : ''}</div>
        ${actions ? html`<div class="actions">${actions}</div>` : ''}</div>`;
}

// ------------------------------------------------------------ mensajes emergentes
export function toast(message, type = 'success') {
    const region = document.getElementById('toasts');
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    item.setAttribute('role', type === 'error' ? 'alert' : 'status');
    item.textContent = message;
    region.append(item);
    setTimeout(() => item.remove(), type === 'error' ? 8000 : 4500);
}

// ------------------------------------------------------------ confirmación de operaciones relevantes
export function confirmDialog({ title, message, confirmLabel = 'Confirmar' }) {
    const dialog = document.getElementById('confirmDialog');
    render(dialog, html`
        <form method="dialog" class="dialog-body">
            <h3>${title}</h3>
            <div>${message}</div>
            <div class="actions">
                <button value="cancel" class="secondary" type="submit">Cancelar</button>
                <button value="ok" type="submit">${confirmLabel}</button>
            </div>
        </form>`);
    return new Promise((resolve) => {
        dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
        dialog.returnValue = 'cancel';
        dialog.showModal();
        dialog.querySelector('button[value="cancel"]').focus();
    });
}
