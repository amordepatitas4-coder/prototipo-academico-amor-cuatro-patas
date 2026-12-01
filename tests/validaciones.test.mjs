// Pruebas de los controles de entrada (validaciones de interfaz) con node:test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRut, isValidRut, isValidMicrochip, isValidEmail, todayISO } from '../public/js/core/format.js';
import { describeError, MESSAGES } from '../public/js/core/errors.js';
import { validateLogin } from '../public/js/modules/auth/login.js';
import { validateAnimalInput } from '../public/js/modules/animals/rules.js';
import { collectAnimal } from '../public/js/modules/animals/logic.js';
import { validateAttentionInput } from '../public/js/modules/health/rules.js';
import { validateAdopterInput, phoneError } from '../public/js/modules/adopters/rules.js';
import { collectAdopter, canAdopt } from '../public/js/modules/adoptions/logic.js';
import { validateAdoptionInput } from '../public/js/modules/adoptions/rules.js';
import { validateExpenseInput, allocationErrors } from '../public/js/modules/expenses/rules.js';
import { parseAmount } from '../public/js/modules/expenses/logic.js';

const fd = (obj) => { const f = new FormData(); Object.entries(obj).forEach(([k, v]) => f.append(k, v)); return f; };
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };

test('RUT: dígito verificador y normalización', () => {
    assert.equal(normalizeRut('12.345.678-5'), '12345678-5');
    assert.equal(normalizeRut('11111111-1'), '11111111-1');
    assert.equal(isValidRut('12345678-9'), false);       // dígito verificador incorrecto
    assert.equal(isValidRut('abc'), false);
});

test('Formatos: microchip de 15 dígitos y correo', () => {
    assert.equal(isValidMicrochip('900000000000001'), true);
    assert.equal(isValidMicrochip('12345'), false);
    assert.equal(isValidEmail('equipo@example.com'), true);
    assert.equal(isValidEmail('sin-arroba'), false);
});

test('Inicio de sesión: campos obligatorios y formato de correo', () => {
    assert.deepEqual(Object.keys(validateLogin({ email: '', password: '' })).sort(), ['email', 'password']);
    assert.ok(validateLogin({ email: 'no-es-correo', password: 'x' }).email);
    assert.deepEqual(validateLogin({ email: 'equipo@example.com', password: 'x' }), {});
});

test('Animal: obligatorios, fechas y microchip', () => {
    const vacio = validateAnimalInput(collectAnimal(fd({})), null);
    assert.ok(vacio.id_especie && vacio.sexo && vacio.fecha_rescate);
    const futuro = validateAnimalInput(collectAnimal(fd({ id_especie: '1', sexo: 'Macho', fecha_rescate: tomorrow() })), null);
    assert.match(futuro.fecha_rescate, /futura/);
    const fechas = validateAnimalInput(collectAnimal(fd({ id_especie: '1', sexo: 'Hembra', fecha_rescate: '2026-08-01', fecha_nacimiento: '2026-09-01' })), null);
    assert.match(fechas.fecha_nacimiento, /posterior/);
    const chip = validateAnimalInput(collectAnimal(fd({ id_especie: '1', sexo: 'Hembra', fecha_rescate: '2026-08-01', microchip: '123' })), null);
    assert.ok(chip.microchip);
    assert.deepEqual(validateAnimalInput(collectAnimal(fd({ id_especie: '1', sexo: 'Hembra', fecha_rescate: '2026-08-01' })), null), {});
});

test('Animal: la fotografía debe ser JPG, PNG o WebP', () => {
    const pdf = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
    const e = validateAnimalInput(collectAnimal(fd({ id_especie: '1', sexo: 'Macho', fecha_rescate: '2026-08-01' })), pdf);
    assert.match(e.foto, /JPG, PNG o WebP/);
});

test('Atención sanitaria: animal, tipo, fecha y próximo control', () => {
    const e = validateAttentionInput({ id_animal: null, id_tipo_atencion: null, fecha: null });
    assert.ok(e.id_animal && e.tipo && e.fecha);
    const control = validateAttentionInput({ id_animal: 1, id_tipo_atencion: 1, fecha: '2026-09-10', proximo_control: '2026-09-01' });
    assert.ok(control.proximo_control);
    assert.match(validateAttentionInput({ id_animal: 1, id_tipo_atencion: 1, fecha: tomorrow() }).fecha, /futura/);
});

test('Adoptante: RUT inválido, duplicado (con otro formato), edad y teléfono', () => {
    const existentes = [{ id_adoptante: 7, nombre: 'Adoptante Prueba QA Uno', rut: '11111111-1' }];
    const invalido = validateAdopterInput(collectAdopter(fd({ nombre: 'Prueba', rut: '12345678-9' })), existentes, null);
    assert.match(invalido.rut, /no es válido/);
    const duplicado = validateAdopterInput(collectAdopter(fd({ nombre: 'Prueba', rut: '11.111.111-1' })), existentes, null);
    assert.match(duplicado.rut, /Ya existe/);
    const edicion = validateAdopterInput(collectAdopter(fd({ nombre: 'Prueba', rut: '11111111-1' })), existentes, 7);
    assert.equal(edicion.rut, undefined);        // al editar se excluye el propio registro
    assert.ok(validateAdopterInput(collectAdopter(fd({ nombre: 'Prueba', rut: '22222222-2', edad: '17' })), [], null).edad);
    assert.ok(phoneError('abc123'));
    assert.ok(phoneError('123'));
    assert.equal(phoneError('+56 9 1234 5678'), null);
});

test('Adopción: reglas de elegibilidad y fechas', () => {
    assert.equal(canAdopt('Disponible para adopción', false), true);
    assert.equal(canAdopt('Adoptado', false), false);
    assert.equal(canAdopt('Disponible para adopción', true), false); // ya tiene adopción vigente
    const animal = { fecha_rescate: '2026-08-01' };
    assert.ok(validateAdoptionInput({ idAnimal: null, idAdoptante: null, fecha: null }, null, null).animal);
    assert.match(validateAdoptionInput({ idAnimal: 1, idAdoptante: 1, fecha: '2026-07-01' }, animal, null).fecha, /rescate/);
    assert.match(validateAdoptionInput({ idAnimal: 1, idAdoptante: 1, fecha: '2026-08-10' }, animal, '2026-08-15').fecha, /hogar temporal/);
    assert.deepEqual(validateAdoptionInput({ idAnimal: 1, idAdoptante: 1, fecha: todayISO() }, animal, null), {});
});

test('Gasto: monto positivo, fecha, mínimo asignado y asignaciones', () => {
    assert.equal(parseAmount('25.000'), 25000);
    assert.equal(parseAmount('-5'), null);
    assert.equal(parseAmount('0'), null);
    assert.equal(parseAmount('12,5'), null);
    const base = { fecha: '2026-09-01', id_categoria_gasto: 1, descripcion: 'Prueba', monto: 10000, montoTexto: '10000' };
    assert.deepEqual(validateExpenseInput(base), {});
    assert.ok(validateExpenseInput({ ...base, monto: null, montoTexto: 'abc' }).monto);
    assert.match(validateExpenseInput(base, 15000).monto, /menor que lo ya asignado/);
    assert.match(validateExpenseInput({ ...base, fecha: tomorrow() }).fecha, /futura/);
    const filas = [{ index: '0', idAnimal: 1, monto: 6000 }, { index: '1', idAnimal: 1, monto: 6000 }];
    const e = allocationErrors(10000, filas);
    assert.ok(e.alloc_animal_1);                 // animal repetido
    assert.ok(allocationErrors(10000, [{ index: '0', idAnimal: 1, monto: 12000 }])._form); // supera el total
});

test('Errores de Supabase: restricciones, permisos y red', async () => {
    assert.match(await describeError({ code: '23505', message: 'duplicate key value violates unique constraint "uq_adoptante_rut"' }), /RUT/);
    assert.match(await describeError({ code: '23514', message: 'violates check constraint "chk_gasto_monto"' }), /mayor que cero/);
    assert.equal(await describeError({ code: '42501', message: 'permission denied' }), MESSAGES.permission);
    assert.equal(await describeError({ code: 'P0001', message: 'El animal ya posee una adopción activa.' }), 'El animal ya posee una adopción activa.');
    assert.equal(await describeError(new TypeError('Failed to fetch')), MESSAGES.network);
});
