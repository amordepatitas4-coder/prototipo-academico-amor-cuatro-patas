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
    html`<div class="state-block" role="status"><span class="spinner" aria-hidden="true"></span> ${text}</div>`;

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

/** Texto visible solo para lectores de pantalla (nombre contextual de botones y enlaces). */
export const srOnly = (text) => html`<span class="sr-only">${text}</span>`;

// ------------------------------------------------------------ anuncios para lectores de pantalla
// Las regiones #srStatus (cortés) y #srAlert (inmediata) existen desde la carga de la página,
// por lo que los lectores de pantalla anuncian los cambios de forma confiable.
export function announce(message, { assertive = false } = {}) {
    const region = document.getElementById(assertive ? 'srAlert' : 'srStatus');
    if (!region) return;
    region.textContent = '';
    // Pausa breve: permite repetir el mismo mensaje y que se anuncie de nuevo.
    setTimeout(() => { region.textContent = message; }, 60);
}

// ------------------------------------------------------------ mensajes emergentes
// Semana 7 (WCAG 2.2.1 y 3.3.1): todos los mensajes se pueden cerrar con el botón «Cerrar».
// Los de éxito se ocultan solos tras 6 s (pausa mientras el puntero o el foco están sobre ellos);
// los errores, las advertencias y los mensajes con información única (persist) permanecen hasta cerrarlos.
const TOAST_LABELS = { success: 'Listo', error: 'Error', warning: 'Atención', info: 'Información' };
const TOAST_DELAY = 6000;

export function toast(message, type = 'success', { persist = type !== 'success' } = {}) {
    const region = document.getElementById('toasts');
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    render(item, html`<div class="toast-text"><strong>${TOAST_LABELS[type] ?? TOAST_LABELS.info}</strong>${message}</div>
        <button type="button" class="toast-close">Cerrar<span class="sr-only"> mensaje</span></button>`);
    region.append(item);
    announce(`${TOAST_LABELS[type] ?? ''}: ${message}`, { assertive: type === 'error' });

    let timer = null;
    const close = () => {
        clearTimeout(timer);
        const hadFocus = item.contains(document.activeElement);
        item.remove();
        // Si el foco estaba en el mensaje, vuelve al título de la vista para no perderlo.
        if (hadFocus) (document.querySelector('[data-page-title]') ?? document.getElementById('main'))?.focus();
    };
    item.querySelector('.toast-close').addEventListener('click', close);
    if (!persist) {
        const start = () => { clearTimeout(timer); timer = setTimeout(close, TOAST_DELAY); };
        const pause = () => clearTimeout(timer);
        item.addEventListener('mouseenter', pause);
        item.addEventListener('mouseleave', () => { if (!item.contains(document.activeElement)) start(); });
        item.addEventListener('focusin', pause);
        item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) start(); });
        start();
    }
    return close;
}

// ------------------------------------------------------------ confirmación de operaciones relevantes
// Semana 7: el diálogo tiene nombre (título) y descripción (mensaje) accesibles, se cierra con Escape
// (comportamiento nativo de <dialog>) y devuelve el foco al control que lo abrió.
export function confirmDialog({ title, message, confirmLabel = 'Confirmar' }) {
    const dialog = document.getElementById('confirmDialog');
    const opener = document.activeElement;
    dialog.setAttribute('aria-labelledby', 'confirmDialogTitle');
    dialog.setAttribute('aria-describedby', 'confirmDialogMessage');
    render(dialog, html`
        <form method="dialog" class="dialog-body">
            <h3 id="confirmDialogTitle">${title}</h3>
            <div id="confirmDialogMessage">${message}</div>
            <div class="actions">
                <button value="cancel" class="secondary" type="submit">Cancelar</button>
                <button value="ok" type="submit">${confirmLabel}</button>
            </div>
        </form>`);
    return new Promise((resolve) => {
        dialog.addEventListener('close', () => {
            resolve(dialog.returnValue === 'ok');
            // Si el control que abrió el diálogo sigue disponible, recupera el foco
            // (si está bloqueado mientras se procesa, bindForm lo devuelve al terminar).
            setTimeout(() => {
                const lost = !document.activeElement || document.activeElement === document.body;
                if (lost && opener?.isConnected && !opener.disabled) opener.focus();
            }, 0);
        }, { once: true });
        dialog.returnValue = 'cancel';
        dialog.showModal();
        dialog.querySelector('button[value="cancel"]').focus();
    });
}
