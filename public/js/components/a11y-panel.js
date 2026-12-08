// Panel flotante de accesibilidad (semana 7).
//
// - Botón azul con el símbolo de acceso universal (abajo a la izquierda), nombre accesible «Accesibilidad».
// - Panel no modal: no atrapa el foco; Escape lo cierra y devuelve el foco al botón.
// - Controles nativos: botones para el tamaño del texto y casillas de verificación para las opciones.
// - Las preferencias se aplican como atributos de <html> (core/preferences.js): no se vuelve a dibujar
//   la vista, por lo que los datos escritos en un formulario se conservan.
// - Se inicializa una sola vez, fuera de <main>, para que esté disponible en todas las áreas.
import { html, render } from './ui.js';

const ICON = html`<svg class="a11y-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
    <circle cx="12" cy="4" r="2"></circle>
    <path d="M3.5 7.4 4 5.5c2.6.7 5.3 1.05 8 1.05s5.4-.35 8-1.05l.5 1.9c-2.05.55-4.2.9-6.4 1.05V12l1.9 9h-2.05L12 14.1 10.05 21H8l1.9-9V8.45c-2.2-.15-4.35-.5-6.4-1.05Z"></path>
</svg>`;

let initialized = false;

export function initA11yPanel() {
    const P = globalThis.A4PPreferences;
    if (initialized || !P || document.getElementById('a11yWidget')) return;
    initialized = true;

    let prefs = P.load();

    const widget = document.createElement('div');
    widget.id = 'a11yWidget';
    widget.className = 'a11y-widget';
    render(widget, html`
        <button type="button" class="a11y-toggle" id="a11yToggle" aria-expanded="false" aria-controls="a11yPanel">
            ${ICON}<span class="sr-only">Accesibilidad</span>
        </button>
        <section class="a11y-panel" id="a11yPanel" aria-labelledby="a11yTitle" hidden>
            <div class="a11y-head">
                <h2 id="a11yTitle">Accesibilidad</h2>
                <button type="button" class="secondary small" id="a11yClose">Cerrar<span class="sr-only"> panel de accesibilidad</span></button>
            </div>
            <div class="a11y-body">
                <div class="a11y-group" role="group" aria-labelledby="a11yTextLabel">
                    <p class="a11y-label" id="a11yTextLabel">Tamaño del texto</p>
                    <div class="a11y-stepper">
                        <button type="button" class="secondary" data-text-step="-1"><span aria-hidden="true">A− </span>Disminuir<span class="sr-only"> tamaño del texto</span></button>
                        <span class="a11y-value" id="a11yTextValue"></span>
                        <button type="button" class="secondary" data-text-step="1"><span aria-hidden="true">A+ </span>Aumentar<span class="sr-only"> tamaño del texto</span></button>
                    </div>
                </div>
                <fieldset class="a11y-options">
                    <legend class="a11y-label">Opciones de visualización</legend>
                    ${P.TOGGLE_NAMES.map((name) => html`
                        <label class="a11y-option">
                            <input type="checkbox" name="${name}">
                            <span class="a11y-option-name">${P.TOGGLES[name].label}</span>
                            <span class="a11y-option-state" aria-hidden="true" data-state-for="${name}"></span>
                        </label>`)}
                </fieldset>
                <button type="button" class="secondary a11y-reset" id="a11yReset">Restablecer preferencias</button>
                <p class="a11y-status" id="a11yStatus" role="status"></p>
            </div>
        </section>`);

    // Después del enlace «Saltar al contenido»: segundo elemento al recorrer con Tab, fuera de <main>.
    const skip = document.querySelector('.skip-link');
    if (skip) skip.after(widget); else document.body.prepend(widget);

    const toggle = widget.querySelector('#a11yToggle');
    const panel = widget.querySelector('#a11yPanel');
    const status = widget.querySelector('#a11yStatus');
    const value = widget.querySelector('#a11yTextValue');
    const stepButtons = [...widget.querySelectorAll('[data-text-step]')];
    const checkboxes = [...widget.querySelectorAll('.a11y-option input')];

    function sync() {
        value.textContent = `${prefs.texto} %`;
        stepButtons.forEach((b) => {
            const atLimit = Number(b.dataset.textStep) < 0 ? prefs.texto === P.TEXT_LEVELS[0] : prefs.texto === P.TEXT_LEVELS.at(-1);
            // aria-disabled (no disabled): el botón conserva el foco al llegar al límite.
            if (atLimit) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
        });
        checkboxes.forEach((box) => {
            box.checked = prefs[box.name];
            widget.querySelector(`[data-state-for="${box.name}"]`).textContent = box.checked ? 'Activado' : 'Desactivado';
        });
    }

    function update(next, message) {
        prefs = P.normalize(next);
        P.apply(prefs);
        const saved = P.save(prefs);
        sync();
        status.textContent = saved ? message
            : `${message} No fue posible guardarla en este navegador: se mantendrá solo mientras la página esté abierta.`;
    }

    function open() {
        panel.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        status.textContent = '';
        panel.querySelector('#a11yTitle').setAttribute('tabindex', '-1');
        panel.querySelector('#a11yTitle').focus();
    }

    function close({ returnFocus = true } = {}) {
        panel.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        if (returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', () => (panel.hidden ? open() : close()));
    widget.querySelector('#a11yClose').addEventListener('click', () => close());
    widget.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !panel.hidden) {
            event.stopPropagation();
            close();
        }
    });

    stepButtons.forEach((b) => b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') {
            status.textContent = `El tamaño del texto ya está en ${prefs.texto} %, el ${Number(b.dataset.textStep) < 0 ? 'mínimo' : 'máximo'} disponible.`;
            return;
        }
        const texto = P.stepText(prefs.texto, Number(b.dataset.textStep));
        update({ ...prefs, texto }, `Tamaño del texto: ${texto} %.`);
    }));

    checkboxes.forEach((box) => box.addEventListener('change', () => {
        update({ ...prefs, [box.name]: box.checked }, `${P.TOGGLES[box.name].label}: ${box.checked ? 'activado' : 'desactivado'}.`);
    }));

    widget.querySelector('#a11yReset').addEventListener('click', () => {
        update(P.DEFAULTS, 'Se restablecieron las preferencias predeterminadas.');
    });

    // Otra pestaña cambió las preferencias: se aplican también aquí.
    window.addEventListener('storage', (event) => {
        if (event.key !== null && event.key !== P.STORAGE_KEY) return;
        prefs = P.load();
        P.apply(prefs);
        sync();
    });

    sync();
}
