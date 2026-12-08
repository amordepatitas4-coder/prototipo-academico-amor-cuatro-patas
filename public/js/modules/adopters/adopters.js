// Adoptantes: listado con búsqueda, registro y edición.
// RUT: validación del dígito verificador y normalización (sistema original); la unicidad la garantiza
// la restricción uq_adoptante_rut de la base, y la interfaz la anticipa para orientar al usuario.
import { html, render, loadingState, errorState, emptyState, pageHeader, toast } from '../../components/ui.js';
import { field, textareaField, requiredHint, formActions } from '../../components/fields.js';
import { restoreFilters, syncFilters } from '../../core/list-state.js';
import { guardForm } from '../../core/unsaved.js';
import { bindForm } from '../../core/forms.js';
import { describeError } from '../../core/errors.js';
import { displayText, normalizeRut } from '../../core/format.js';
import * as api from '../../services/adoptions.js';
import { collectAdopter, EDAD_MIN, EDAD_MAX } from '../adoptions/logic.js';
import { validateAdopterInput } from './rules.js';

const fold = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export async function viewAdopters(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Adoptantes', 'Personas registradas para adoptar.',
        html`<a class="button" href="#/admin/adoptantes/nuevo">Registrar adoptante</a>`)}<div data-content>${loadingState()}</div></section>`);
    let adopters;
    try { adopters = await api.listAdopters(); } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        main.querySelector('[data-retry]').addEventListener('click', () => viewAdopters(main, ctx));
        return;
    }
    if (!ctx.isCurrent()) return;
    render(main.querySelector('[data-content]'), html`
        <form class="toolbar" role="search" id="adopterSearch"><label>Buscar por nombre o RUT<input type="search" name="q" autocomplete="off" placeholder="Ej.: 11111111-1"></label></form>
        <p class="result-count" role="status" id="adopterCount"></p>
        <div class="table-wrap" id="adopterTable"></div>`);
    const form = document.getElementById('adopterSearch');
    restoreFilters(form, ctx.query);
    const draw = () => {
        syncFilters(form, ctx.path);
        const term = fold(form.elements.q.value).trim();
        const digits = term.replace(/[^0-9k]/g, '');
        const list = adopters.filter((a) => !term || fold(a.nombre).includes(term) || (digits && fold(a.rut).replace(/[^0-9k]/g, '').includes(digits)));
        document.getElementById('adopterCount').textContent = `${list.length} de ${adopters.length} adoptantes`;
        render(document.getElementById('adopterTable'), list.length ? html`<table><caption class="sr-only">Adoptantes registrados</caption>
            <thead><tr><th scope="col">Nombre</th><th scope="col">RUT</th><th scope="col">Teléfono</th><th scope="col">Correo</th><th scope="col">Acciones</th></tr></thead>
            <tbody>${list.map((a) => html`<tr><td>${a.nombre}</td><td>${a.rut}</td><td>${displayText(a.telefono)}</td><td>${displayText(a.email)}</td>
                <td class="row-actions"><a class="button secondary small" href="#/admin/adoptantes/${a.id_adoptante}/editar">Editar<span class="sr-only"> a ${a.nombre}</span></a>
                <a class="button secondary small" href="#/admin/adopciones/nueva?adoptante=${a.id_adoptante}">Registrar adopción<span class="sr-only"> con ${a.nombre}</span></a></td></tr>`)}</tbody></table>`
            : emptyState(adopters.length ? 'No hay adoptantes que coincidan con la búsqueda.' : 'Aún no hay adoptantes registrados.'));
    };
    form.addEventListener('input', draw);
    form.addEventListener('submit', (e) => e.preventDefault());
    draw();
}

export async function viewAdopterForm(main, ctx) {
    const id = ctx.params.id ? Number(ctx.params.id) : null;
    const title = id ? 'Editar adoptante' : 'Registrar adoptante';
    render(main, html`<section class="view">${pageHeader(title, 'Datos de contacto de la persona adoptante.')}<div data-content>${loadingState()}</div></section>`);
    let adopters; let row = null;
    try {
        [adopters, row] = await Promise.all([api.listAdopters(), id ? api.getAdopter(id) : null]);
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        return;
    }
    if (!ctx.isCurrent()) return;
    if (id && !row) { render(main.querySelector('[data-content]'), emptyState('No se encontró el adoptante.')); return; }
    const v = row ?? {};
    const back = ctx.query.get('volver') === 'adopcion' ? '#/admin/adopciones/nueva' : '#/admin/adoptantes';
    render(main.querySelector('[data-content]'), html`
        <form class="form" id="adopterForm" novalidate>
            ${requiredHint}
            <fieldset><legend>Identificación</legend><div class="form-grid">
                ${field({ label: 'Nombre completo', name: 'nombre', value: v.nombre, required: true, attrs: 'maxlength="150" autocomplete="off"' })}
                ${field({ label: 'RUT', name: 'rut', value: v.rut, required: true, help: 'Con o sin puntos, con guion y dígito verificador (por ejemplo, 12.345.678-5). Se guarda como 12345678-5.', attrs: 'maxlength="12" autocomplete="off"' })}
                ${field({ label: 'Edad', name: 'edad', type: 'number', value: v.edad, help: `Opcional. La Fundación exige mayoría de edad (${EDAD_MIN} a ${EDAD_MAX}).`, attrs: `min="${EDAD_MIN}" max="${EDAD_MAX}" step="1" inputmode="numeric"` })}
                ${field({ label: 'Ocupación', name: 'ocupacion', value: v.ocupacion, attrs: 'maxlength="100"' })}
            </div></fieldset>
            <fieldset><legend>Contacto</legend><div class="form-grid">
                ${field({ label: 'Teléfono', name: 'telefono', type: 'tel', value: v.telefono, help: 'Opcional. Ej.: +56 9 1234 5678.', attrs: 'maxlength="30" autocomplete="off"' })}
                ${field({ label: 'Correo electrónico', name: 'email', type: 'email', value: v.email, attrs: 'maxlength="254" autocomplete="off"' })}
                ${field({ label: 'Dirección', name: 'direccion', value: v.direccion, full: true })}
                ${textareaField({ label: 'Observaciones', name: 'observaciones', value: v.observaciones })}
            </div></fieldset>
            ${formActions(id ? 'Guardar cambios' : 'Registrar adoptante', back)}
        </form>`);

    const form = document.getElementById('adopterForm');
    // Normalización visible del RUT al salir del campo (12.345.678-5 → 12345678-5).
    form.elements.rut.addEventListener('blur', () => {
        const normalized = normalizeRut(form.elements.rut.value);
        if (normalized) form.elements.rut.value = normalized;
    });

    guardForm(form);
    bindForm(form, {
        collect: collectAdopter,
        validate: (values) => validateAdopterInput(values, adopters, id),
        submit: async (values) => (id ? (await api.updateAdopter(id, values), id) : (await api.createAdopter(values)).id_adoptante),
        onSuccess: (idAdoptante) => {
            toast(id ? 'Adoptante actualizado.' : 'Adoptante registrado.');
            if (ctx.query.get('volver') === 'adopcion') ctx.navigate('/admin/adopciones/nueva', { adoptante: idAdoptante });
            else ctx.navigate('/admin/adoptantes');
        },
        busyLabel: 'Guardando…',
        context: title,
    });
}
