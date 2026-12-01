// Pruebas del reporte de excepciones y del Worker (configuración pública y rutas de Webpay).
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeExceptions } from '../public/js/modules/reports/logic.js';
import worker from '../src/index.js';

test('Excepciones: control vencido, sin atención, sin microchip, esterilización y seguimiento', () => {
    const today = '2026-11-30';
    const data = {
        animals: [
            { id_animal: 1, nombre: 'Max', estado: { nombre_estado: 'En tratamiento' }, fecha_rescate: '2026-09-01', microchip: null, estado_esterilizacion: 'No esterilizado' },
            { id_animal: 2, nombre: 'Luna', estado: { nombre_estado: 'Rescatado' }, fecha_rescate: '2026-10-01', microchip: '900000000000001', estado_esterilizacion: 'Sin información' },
            { id_animal: 3, nombre: 'Nala', estado: { nombre_estado: 'Disponible para adopción' }, fecha_rescate: '2026-06-01', microchip: null, estado_esterilizacion: 'Sin información' },
        ],
        atenciones: [{ id_animal: 1, fecha: '2026-09-02', proximo_control: '2026-09-16' }],
        adopciones: [{ id_adopcion: 9, id_animal: 4, fecha_adopcion: '2026-08-15', animal: { nombre: 'Toby' }, adoptante: { nombre: 'QA' } }],
        seguimientos: [{ id_adopcion: 9, fecha: '2026-09-15' }],
    };
    const tipos = computeExceptions(data, today).map((x) => `${x.tipo}:${x.referencia}`).sort();
    assert.deepEqual(tipos, [
        'Adopción sin seguimiento:Toby',
        'Control sanitario vencido:Max',
        'Esterilización sin información:Nala',
        'Sin atención sanitaria:Luna',
        'Sin microchip:Nala',
    ]);
    // Una atención posterior al control programado resuelve la excepción.
    data.atenciones.push({ id_animal: 1, fecha: '2026-09-17', proximo_control: null });
    assert.ok(!computeExceptions(data, today).some((x) => x.tipo === 'Control sanitario vencido'));
});

const call = (path, env, init) => worker.fetch(new Request(`https://prototipo.test${path}`, init), env);

test('Worker: entrega solo una clave pública de Supabase', async () => {
    const ok = await (await call('/js/config/env.js', { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_xyz' })).text();
    assert.match(ok, /SUPABASE_KEY = "sb_publishable_xyz"/);
    const secret = await (await call('/js/config/env.js', { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_secret_xyz' })).text();
    assert.match(secret, /SUPABASE_KEY = ""/);
    const serviceRole = `x.${btoa(JSON.stringify({ role: 'service_role' }))}.y`;
    const jwt = await (await call('/js/config/env.js', { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: serviceRole })).text();
    assert.match(jwt, /SUPABASE_KEY = ""/);
});

test('Worker: Webpay exige configuración completa y APP_ORIGIN válido', async () => {
    const base = { TBK_API_URL: 'https://webpay3gint.transbank.cl', TBK_COMMERCE_CODE: '597055555532', TBK_API_KEY: 'k', ORDER_SIGNING_SECRET: 's' };
    assert.equal((await call('/api/health', base)).status, 503);                                   // falta APP_ORIGIN
    assert.equal((await call('/api/health', { ...base, APP_ORIGIN: 'https://prototipo.test' })).status, 200);
    assert.equal((await call('/api/health', { ...base, APP_ORIGIN: 'http://inseguro.test' })).status, 503);
    const sinFirma = await call('/api/receipt?receipt=%7B%7D&sig=falsa', { ...base, APP_ORIGIN: 'https://prototipo.test' });
    assert.equal(sinFirma.status, 400);                                                                   // comprobante no firmado
    const monto = await call('/api/create', { ...base, APP_ORIGIN: 'https://prototipo.test' }, { method: 'POST', body: new URLSearchParams({ amount: '0' }) });
    assert.equal(monto.status, 400);                                                                      // monto inválido, sin llamar a Transbank
});
