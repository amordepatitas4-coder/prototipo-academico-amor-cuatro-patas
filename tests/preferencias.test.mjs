// Pruebas de las preferencias de accesibilidad (semana 7) y del aviso de cambios sin guardar, con node:test.
// core/preferences.js es un script clásico: al importarlo queda disponible en globalThis.A4PPreferences.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/core/preferences.js';
import { serializeEntries } from '../public/js/core/unsaved.js';

const P = globalThis.A4PPreferences;

/** Almacenamiento en memoria con la misma interfaz que localStorage. */
function memoryStorage(initial = {}) {
    const data = new Map(Object.entries(initial));
    return {
        getItem: (k) => (data.has(k) ? data.get(k) : null),
        setItem: (k, v) => { data.set(k, String(v)); },
        removeItem: (k) => { data.delete(k); },
        data,
    };
}

/** Almacenamiento que falla siempre (modo privado, cuota llena o cookies bloqueadas). */
const brokenStorage = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('QuotaExceededError'); },
    removeItem() { throw new Error('SecurityError'); },
};

/** Elemento mínimo con la interfaz de atributos usada por apply(). */
function fakeElement() {
    const attrs = new Map();
    return {
        setAttribute: (k, v) => attrs.set(k, String(v)),
        removeAttribute: (k) => attrs.delete(k),
        getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
        attrs,
    };
}

test('Preferencias: definición única de valores predeterminados y permitidos', () => {
    assert.equal(P.STORAGE_KEY, 'a4p-accesibilidad');
    assert.deepEqual([...P.TEXT_LEVELS], [100, 125, 150, 175, 200]);
    assert.deepEqual([...P.TOGGLE_NAMES], ['contraste', 'espaciado', 'enlaces', 'foco']);
    assert.deepEqual({ ...P.DEFAULTS }, { texto: 100, contraste: false, espaciado: false, enlaces: false, foco: false });
    assert.ok(Object.isFrozen(P.DEFAULTS) && Object.isFrozen(P.TEXT_LEVELS));
});

test('Preferencias: normalize descarta valores fuera de rango, tipos incorrectos y claves desconocidas', () => {
    assert.deepEqual(P.normalize({ texto: 300, contraste: 'true', enlaces: 1, foco: true, extra: 'x' }),
        { texto: 100, contraste: false, espaciado: false, enlaces: false, foco: true });
    assert.equal(P.normalize({ texto: '150' }).texto, 150);
    assert.equal(P.normalize({ texto: 110 }).texto, 100);
    for (const raw of [null, undefined, 42, 'texto', [], [1, 2]]) assert.deepEqual(P.normalize(raw), { ...P.DEFAULTS });
});

test('Preferencias: datos corruptos en el almacenamiento vuelven a los valores predeterminados', () => {
    for (const text of ['{', 'no es JSON', '', 'null', '[]', '"texto"', '{"texto":"grande"}']) {
        assert.deepEqual(P.parse(text), { ...P.DEFAULTS }, `entrada: ${text}`);
    }
    const store = memoryStorage({ 'a4p-accesibilidad': '{roto' });
    assert.deepEqual(P.load(store), { ...P.DEFAULTS });
});

test('Preferencias: guardar y recuperar (persistencia entre recargas)', () => {
    const store = memoryStorage();
    const prefs = { texto: 175, contraste: true, espaciado: false, enlaces: true, foco: false };
    assert.equal(P.save(prefs, store), true);
    assert.deepEqual(JSON.parse(store.getItem(P.STORAGE_KEY)), prefs);
    assert.deepEqual(P.load(store), prefs);
});

test('Preferencias: solo se guardan preferencias visuales conocidas', () => {
    const store = memoryStorage();
    P.save({ texto: 125, correo: 'persona@ejemplo.cl', nombre: 'Ana' }, store);
    assert.deepEqual(Object.keys(JSON.parse(store.getItem(P.STORAGE_KEY))).sort(), ['contraste', 'enlaces', 'espaciado', 'foco', 'texto']);
});

test('Preferencias: restablecer elimina la clave guardada', () => {
    const store = memoryStorage();
    P.save({ texto: 200, foco: true }, store);
    assert.equal(P.clear(store), true);
    assert.equal(store.getItem(P.STORAGE_KEY), null);
    assert.deepEqual(P.load(store), { ...P.DEFAULTS });
    // Guardar los valores predeterminados equivale a restablecer.
    P.save({ texto: 150 }, store);
    P.save(P.DEFAULTS, store);
    assert.equal(store.data.size, 0);
});

test('Preferencias: almacenamiento no disponible o con errores', () => {
    assert.deepEqual(P.load(null), { ...P.DEFAULTS });
    assert.equal(P.save({ texto: 150 }, null), false);
    assert.deepEqual(P.load(brokenStorage), { ...P.DEFAULTS });
    assert.equal(P.save({ texto: 150 }, brokenStorage), false);
    assert.equal(P.clear(brokenStorage), false);
});

test('Preferencias: atributos aplicados al elemento raíz, combinables y reversibles', () => {
    const all = { texto: 200, contraste: true, espaciado: true, enlaces: true, foco: true };
    assert.deepEqual(P.toAttributes(all), {
        'data-texto': '200', 'data-contraste': 'alto', 'data-espaciado': 'amplio', 'data-enlaces': 'resaltar', 'data-foco': 'reforzado',
    });
    const el = fakeElement();
    P.apply(all, el);
    assert.equal(el.attrs.size, 5);
    P.apply({ texto: 125, enlaces: true }, el);
    assert.deepEqual(Object.fromEntries(el.attrs), { 'data-texto': '125', 'data-enlaces': 'resaltar' });
    P.apply(P.DEFAULTS, el);
    assert.equal(el.attrs.size, 0, 'con los valores predeterminados no queda ningún atributo');
});

test('Preferencias: el tamaño del texto avanza por niveles sin salir del rango', () => {
    assert.equal(P.stepText(100, 1), 125);
    assert.equal(P.stepText(175, 1), 200);
    assert.equal(P.stepText(200, 1), 200);
    assert.equal(P.stepText(125, -1), 100);
    assert.equal(P.stepText(100, -1), 100);
    assert.equal(P.stepText(999, 1), 125, 'un valor desconocido parte desde el mínimo');
});

test('Cambios sin guardar: la serialización detecta cambios y archivos', () => {
    const base = serializeEntries([['nombre', 'Luna'], ['especie', '1']]);
    assert.equal(serializeEntries([['nombre', 'Luna'], ['especie', '1']]), base, 'sin cambios: mismo resultado');
    assert.notEqual(serializeEntries([['nombre', 'Luna QA'], ['especie', '1']]), base);
    const empty = { name: '', size: 0 };
    const photo = { name: 'foto.jpg', size: 2048 };
    assert.equal(serializeEntries([['foto', empty]]), 'foto=', 'un campo de archivo vacío no cuenta como cambio');
    assert.notEqual(serializeEntries([['foto', photo]]), serializeEntries([['foto', empty]]));
});
