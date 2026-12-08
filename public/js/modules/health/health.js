// Atenciones sanitarias: listado por animal, registro y edición.
// Reglas: validateAttention del sistema original + CHECK chk_atencion_proximo_control en la base.
import { html, render, loadingState, errorState, emptyState, pageHeader, toast } from '../../components/ui.js';
import { field, selectField, textareaField, requiredHint, formActions } from '../../components/fields.js';
import { controlBadge } from '../../components/badges.js';
import { restoreFilters, syncFilters } from '../../core/list-state.js';
import { guardForm } from '../../core/unsaved.js';
import { bindForm } from '../../core/forms.js';
import { describeError } from '../../core/errors.js';
import { displayText, formatDate, todayISO } from '../../core/format.js';
import { loadCatalog, selectable } from '../../services/catalogs.js';
import { listAnimals } from '../../services/animals.js';
import * as api from '../../services/health.js';
import { controlStatus, animalName } from '../animals/logic.js';
import { collectAttention, validateAttentionInput } from './rules.js';

export async function viewAttentions(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Atenciones sanitarias', 'Historial sanitario de los animales rescatados.',
        html`<a class="button" href="#/admin/atenciones/nueva">Registrar atención</a>`)}<div data-content>${loadingState()}</div></section>`);
    let rows; let animals;
    try {
        [rows, animals] = await Promise.all([api.listAttentions(), listAnimals()]);
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        main.querySelector('[data-retry]').addEventListener('click', () => viewAttentions(main, ctx));
        return;
    }
    if (!ctx.isCurrent()) return;
    const box = main.querySelector('[data-content]');
    const selected = ctx.query.get('animal') ?? '';
    render(box, html`
        <form class="toolbar" id="healthFilters">
            ${selectField({ label: 'Animal', name: 'animal', items: animals.map((a) => ({ value: a.id_animal, label: `${animalName(a)} (N° ${a.id_animal})` })), value: selected, placeholder: 'Todos los animales' })}
        </form>
        <p class="result-count" role="status" id="healthCount"></p>
        <div class="table-wrap" id="healthTable"></div>`);
    const form = document.getElementById('healthFilters');
    restoreFilters(form, ctx.query);
    const draw = () => {
        syncFilters(form, ctx.path);
        const animal = form.elements.animal.value;
        const list = animal ? rows.filter((r) => String(r.id_animal) === animal) : rows;
        document.getElementById('healthCount').textContent = `${list.length} atenciones`;
        render(document.getElementById('healthTable'), list.length ? html`<table><caption class="sr-only">Atenciones sanitarias registradas</caption>
            <thead><tr><th scope="col">Fecha</th><th scope="col">Animal</th><th scope="col">Tipo</th><th scope="col">Veterinario</th>
                <th scope="col">Próximo control</th><th scope="col">Acciones</th></tr></thead>
            <tbody>${list.map((r) => html`<tr><td>${formatDate(r.fecha)}</td>
                <td><a href="#/admin/animales/${r.id_animal}">${r.animal?.nombre ?? `N° ${r.id_animal}`}</a></td>
                <td>${r.tipo?.nombre}</td><td>${displayText(r.veterinario)}</td>
                <td>${formatDate(r.proximo_control)} ${controlBadge(controlStatus(r.proximo_control))}</td>
                <td><a class="button secondary small" href="#/admin/atenciones/${r.id_atencion_sanitaria}/editar">Editar<span class="sr-only"> atención del ${formatDate(r.fecha)}, ${r.animal?.nombre ?? `N° ${r.id_animal}`}</span></a></td></tr>`)}</tbody></table>`
            : emptyState('No hay atenciones registradas para este filtro.'));
    };
    form.addEventListener('change', draw);
    draw();
}

export async function viewAttentionForm(main, ctx) {
    const id = ctx.params.id ? Number(ctx.params.id) : null;
    const title = id ? 'Editar atención sanitaria' : 'Registrar atención sanitaria';
    render(main, html`<section class="view">${pageHeader(title, 'Selecciona el animal y el tipo de atención desde los registros existentes.')}<div data-content>${loadingState()}</div></section>`);
    let tipos; let animals; let row = null;
    try {
        [tipos, animals, row] = await Promise.all([loadCatalog('tipo_atencion_sanitaria'), listAnimals(), id ? api.getAttention(id) : null]);
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        return;
    }
    if (!ctx.isCurrent()) return;
    if (id && !row) { render(main.querySelector('[data-content]'), emptyState('No se encontró la atención.')); return; }

    const v = row ?? { id_animal: ctx.query.get('animal'), fecha: todayISO() };
    const today = todayISO();
    const back = v.id_animal && ctx.query.get('animal') ? `#/admin/animales/${v.id_animal}` : '#/admin/atenciones';
    const animalItems = animals.map((a) => ({ value: a.id_animal, label: `${animalName(a)} (N° ${a.id_animal}) · ${a.estado?.nombre_estado}` }));
    render(main.querySelector('[data-content]'), html`
        <form class="form" id="attentionForm" novalidate>
            ${requiredHint}
            <fieldset><legend>Atención</legend><div class="form-grid">
                ${id ? html`<div class="field"><label for="f-animal-ro">Animal</label><input id="f-animal-ro" value="${row.animal?.nombre ?? `N° ${row.id_animal}`}" readonly>
                    <input type="hidden" name="id_animal" value="${row.id_animal}"></div>`
                    : selectField({ label: 'Animal', name: 'id_animal', required: true, items: animalItems, value: v.id_animal, help: 'Solo animales con ficha activa.' })}
                ${selectField({ label: 'Tipo de atención', name: 'tipo', required: true, items: selectable(tipos, v.id_tipo_atencion), value: v.id_tipo_atencion })}
                ${field({ label: 'Fecha de la atención', name: 'fecha', type: 'date', value: v.fecha, required: true, attrs: `max="${today}"` })}
                ${field({ label: 'Veterinario', name: 'veterinario', value: v.veterinario, attrs: 'maxlength="150"' })}
                ${field({ label: 'Próximo control', name: 'proximo_control', type: 'date', value: v.proximo_control, help: 'Opcional. No puede ser anterior a la fecha de la atención.' })}
            </div></fieldset>
            <fieldset><legend>Indicaciones</legend><div class="form-grid">
                ${textareaField({ label: 'Tratamiento', name: 'tratamiento', value: v.tratamiento })}
                ${textareaField({ label: 'Medicamentos', name: 'medicamento', value: v.medicamento })}
                ${textareaField({ label: 'Observaciones', name: 'observaciones', value: v.observaciones })}
            </div></fieldset>
            ${formActions(id ? 'Guardar cambios' : 'Registrar atención', back)}
        </form>`);

    const form = document.getElementById('attentionForm');
    // Ayuda dinámica: el próximo control no puede ser anterior a la fecha de la atención.
    const syncMin = () => { form.elements.proximo_control.min = form.elements.fecha.value || ''; };
    form.elements.fecha.addEventListener('change', syncMin);
    syncMin();

    guardForm(form);
    bindForm(form, {
        collect: collectAttention,
        validate: validateAttentionInput,
        submit: async (values) => (id ? (await api.updateAttention(id, values), values.id_animal) : (await api.createAttention(values), values.id_animal)),
        onSuccess: (idAnimal) => { toast(id ? 'Atención actualizada.' : 'Atención sanitaria registrada.'); ctx.navigate(`/admin/animales/${idAnimal}`); },
        busyLabel: 'Guardando…',
        context: title,
    });
}
