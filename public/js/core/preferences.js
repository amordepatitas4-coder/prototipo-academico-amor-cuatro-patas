// Preferencias visuales de accesibilidad (semana 7).
//
// Única definición de valores predeterminados y permitidos. Se carga como script clásico en <head>
// (antes de dibujar la página, para evitar parpadeos) y queda disponible como globalThis.A4PPreferences
// para el panel (components/a11y-panel.js) y para las pruebas automatizadas (tests/preferencias.test.mjs).
//
// - Solo guarda preferencias visuales en localStorage (clave «a4p-accesibilidad»); nunca datos personales.
// - Tolera datos corruptos, valores fuera de rango y navegadores sin almacenamiento disponible.
// - Se aplican como atributos del elemento <html> (data-texto, data-contraste, …) que a11y.css
//   traduce en variables y estilos. No requiere estilos en línea (compatible con la CSP).
(function (root) {
    'use strict';

    var STORAGE_KEY = 'a4p-accesibilidad';
    var TEXT_LEVELS = Object.freeze([100, 125, 150, 175, 200]);

    // Opciones activables: nombre de la preferencia → atributo y valor que se aplican cuando está activa.
    var TOGGLES = Object.freeze({
        contraste: Object.freeze({ attribute: 'data-contraste', value: 'alto', label: 'Alto contraste' }),
        espaciado: Object.freeze({ attribute: 'data-espaciado', value: 'amplio', label: 'Mayor espaciado del texto' }),
        enlaces: Object.freeze({ attribute: 'data-enlaces', value: 'resaltar', label: 'Resaltar enlaces' }),
        foco: Object.freeze({ attribute: 'data-foco', value: 'reforzado', label: 'Foco reforzado' }),
    });
    var TOGGLE_NAMES = Object.freeze(Object.keys(TOGGLES));
    var TEXT_ATTRIBUTE = 'data-texto';

    var DEFAULTS = Object.freeze({ texto: 100, contraste: false, espaciado: false, enlaces: false, foco: false });

    /** Devuelve un objeto de preferencias válido a partir de cualquier valor (lo desconocido se descarta). */
    function normalize(raw) {
        var out = { texto: DEFAULTS.texto };
        TOGGLE_NAMES.forEach(function (name) { out[name] = false; });
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
        var texto = Number(raw.texto);
        if (TEXT_LEVELS.indexOf(texto) !== -1) out.texto = texto;
        TOGGLE_NAMES.forEach(function (name) { out[name] = raw[name] === true; });
        return out;
    }

    /** Interpreta el texto guardado; ante JSON inválido devuelve los valores predeterminados. */
    function parse(text) {
        if (typeof text !== 'string' || text === '') return normalize(null);
        try { return normalize(JSON.parse(text)); } catch (e) { return normalize(null); }
    }

    function isDefault(prefs) {
        var p = normalize(prefs);
        return p.texto === DEFAULTS.texto && TOGGLE_NAMES.every(function (name) { return p[name] === DEFAULTS[name]; });
    }

    // El acceso a localStorage puede lanzar errores (modo privado, cookies bloqueadas, cuota llena).
    function defaultStorage() {
        try { return root.localStorage || null; } catch (e) { return null; }
    }

    function load(storage) {
        var store = storage === undefined ? defaultStorage() : storage;
        if (!store) return normalize(null);
        try { return parse(store.getItem(STORAGE_KEY)); } catch (e) { return normalize(null); }
    }

    /** Guarda las preferencias. Devuelve false si no fue posible (se siguen aplicando en la página). */
    function save(prefs, storage) {
        var store = storage === undefined ? defaultStorage() : storage;
        var clean = normalize(prefs);
        if (!store) return false;
        try {
            if (isDefault(clean)) store.removeItem(STORAGE_KEY);
            else store.setItem(STORAGE_KEY, JSON.stringify(clean));
            return true;
        } catch (e) { return false; }
    }

    function clear(storage) {
        return save(normalize(null), storage);
    }

    /** Atributos que corresponden a unas preferencias (null = quitar el atributo). */
    function toAttributes(prefs) {
        var p = normalize(prefs);
        var attrs = {};
        attrs[TEXT_ATTRIBUTE] = p.texto === DEFAULTS.texto ? null : String(p.texto);
        TOGGLE_NAMES.forEach(function (name) { attrs[TOGGLES[name].attribute] = p[name] ? TOGGLES[name].value : null; });
        return attrs;
    }

    /** Aplica las preferencias al elemento raíz del documento. */
    function apply(prefs, element) {
        var el = element || (root.document && root.document.documentElement);
        if (!el) return;
        var attrs = toAttributes(prefs);
        Object.keys(attrs).forEach(function (name) {
            if (attrs[name] === null) el.removeAttribute(name);
            else el.setAttribute(name, attrs[name]);
        });
    }

    /** Siguiente nivel de tamaño de texto (direction: +1 aumenta, −1 disminuye), sin salir del rango. */
    function stepText(current, direction) {
        var index = TEXT_LEVELS.indexOf(Number(current));
        if (index === -1) index = 0;
        var next = Math.min(TEXT_LEVELS.length - 1, Math.max(0, index + (direction > 0 ? 1 : -1)));
        return TEXT_LEVELS[next];
    }

    root.A4PPreferences = Object.freeze({
        STORAGE_KEY: STORAGE_KEY,
        TEXT_LEVELS: TEXT_LEVELS,
        TOGGLES: TOGGLES,
        TOGGLE_NAMES: TOGGLE_NAMES,
        DEFAULTS: DEFAULTS,
        normalize: normalize,
        parse: parse,
        isDefault: isDefault,
        load: load,
        save: save,
        clear: clear,
        toAttributes: toAttributes,
        apply: apply,
        stepText: stepText,
    });
}(globalThis));
