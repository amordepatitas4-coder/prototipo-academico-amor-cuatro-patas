// Adopciones: consulta y registro mediante la RPC registrar_adopcion.
// La RPC garantiza en la base: animal activo, una sola adopción vigente, cierre de la permanencia en
// hogar temporal, estado «Adoptado» e historial del cambio, todo en una misma transacción.
import { html, render, loadingState, errorState, emptyState, pageHeader, toast, confirmDialog } from '../../components/ui.js';
import { adoptionBadge, stateBadge } from '../../components/badges.js';
import { field, selectField, textareaField, requiredHint, formActions } from '../../components/fields.js';
import { restoreFilters, syncFilters } from '../../core/list-state.js';
import { guardForm } from '../../core/unsaved.js';
import { bindForm } from '../../core/forms.js';
import { describeError } from '../../core/errors.js';
import { ESTADOS } from '../../core/domain.js';
import { emptyToNull, formatDate, todayISO } from '../../core/format.js';
import { listAnimals } from '../../services/animals.js';
import * as api from '../../services/adoptions.js';
import { canAdopt } from './logic.js';
import { validateAdoptionInput } from './rules.js';
import { animalName } from '../animals/logic.js';

export async function viewAdoptions(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Adopciones', 'Adopciones registradas y su situación.',
        html`<a class="button" href="#/admin/adopciones/nueva">Registrar adopción</a>`)}<div data-content>${loadingState()}</div></section>`);
    let rows;
    try { rows = await api.listAdoptions(); } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        main.querySelector('[data-retry]').addEventListener('click', () => viewAdoptions(main, ctx));
        return;
    }
    if (!ctx.isCurrent()) return;
    render(main.querySelector('[data-content]'), html`
        <form class="toolbar" id="adoptionFilters">
            ${selectField({ label: 'Estado de la adopción', name: 'estado', items: [...new Set(rows.map((r) => r.estado?.nombre))].filter(Boolean), placeholder: 'Todos' })}
        </form>
        <p class="result-count" role="status" id="adoptionCount"></p>
        <div class="table-wrap" id="adoptionTable"></div>`);
    const form = document.getElementById('adoptionFilters');
    restoreFilters(form, ctx.query);
    const draw = () => {
        syncFilters(form, ctx.path);
        const estado = form.elements.estado.value;
        const list = estado ? rows.filter((r) => r.estado?.nombre === estado) : rows;
        document.getElementById('adoptionCount').textContent = `${list.length} adopciones`;
        render(document.getElementById('adoptionTable'), list.length ? html`<table><caption class="sr-only">Adopciones registradas</caption>
            <thead><tr><th scope="col">Fecha</th><th scope="col">Animal</th><th scope="col">Estado del animal</th><th scope="col">Adoptante</th>
                <th scope="col">Adopción</th><th scope="col">Finalización</th></tr></thead>
            <tbody>${list.map((r) => html`<tr><td>${formatDate(r.fecha_adopcion)}</td>
                <td><a href="#/admin/animales/${r.id_animal}">${animalName(r.animal)}</a></td><td>${stateBadge(r.animal?.estado?.nombre_estado)}</td>
                <td>${r.adoptante?.nombre} (${r.adoptante?.rut})</td><td>${adoptionBadge(r.estado?.nombre)}</td>
                <td>${r.fecha_finalizacion ? html`${formatDate(r.fecha_finalizacion)}${r.motivo_finalizacion ? html` · ${r.motivo_finalizacion}` : ''}` : 'Vigente'}</td></tr>`)}</tbody></table>`
            : emptyState('No hay adopciones para este filtro.'));
    };
    form.addEventListener('change', draw);
    draw();
}

export async function viewAdoptionForm(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Registrar adopción', 'Solo se muestran los animales que pueden adoptarse según las reglas del sistema.')}<div data-content>${loadingState()}</div></section>`);
    let animals; let adopters; let active; let stays;
    try {
        [animals, adopters, active, stays] = await Promise.all([listAnimals(), api.listAdopters(), api.activeAdoptionAnimalIds(), api.activeStays()]);
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(main.querySelector('[data-content]'), errorState(await describeError(err)));
        return;
    }
    if (!ctx.isCurrent()) return;

    // Regla del sistema original (canAdopt): no Adoptado y sin adopción vigente.
    const eligible = animals.filter((a) => canAdopt(a.estado?.nombre_estado, active.has(a.id_animal)));
    const box = main.querySelector('[data-content]');
    if (!eligible.length || !adopters.length) {
        render(box, html`<div class="alert alert-info">${!eligible.length ? 'No hay animales disponibles para una nueva adopción.' : 'Primero registra un adoptante.'}</div>
            <a class="button" href="${adopters.length ? '#/admin/adopciones' : '#/admin/adoptantes/nuevo?volver=adopcion'}">${adopters.length ? 'Volver' : 'Registrar adoptante'}</a>`);
        return;
    }
    const today = todayISO();
    render(box, html`
        <form class="form" id="adoptionForm" novalidate>
            ${requiredHint}
            <fieldset><legend>Adopción</legend><div class="form-grid">
                ${selectField({ label: 'Animal', name: 'animal', required: true, value: ctx.query.get('animal'),
                    items: eligible.map((a) => ({ value: a.id_animal, label: `${animalName(a)} (N° ${a.id_animal}) · ${a.estado?.nombre_estado}` })),
                    help: 'Se excluyen los animales adoptados o con una adopción vigente.' })}
                ${selectField({ label: 'Adoptante', name: 'adoptante', required: true, value: ctx.query.get('adoptante'),
                    items: adopters.map((a) => ({ value: a.id_adoptante, label: `${a.nombre} · ${a.rut}` })) })}
                ${field({ label: 'Fecha de adopción', name: 'fecha', type: 'date', value: today, required: true, attrs: `max="${today}"` })}
                ${textareaField({ label: 'Observaciones', name: 'observaciones' })}
            </div>
            <p class="help"><a href="#/admin/adoptantes/nuevo?volver=adopcion">¿El adoptante no está en la lista? Regístralo aquí.</a></p>
            <div id="animalNotice" aria-live="polite"></div></fieldset>
            ${formActions('Registrar adopción', '#/admin/adopciones')}
        </form>`);

    const form = document.getElementById('adoptionForm');
    const byId = (id) => eligible.find((a) => String(a.id_animal) === String(id));
    const showNotice = () => {
        const animal = byId(form.elements.animal.value);
        const notice = document.getElementById('animalNotice');
        if (!animal) { notice.innerHTML = ''; return; }
        const estado = animal.estado?.nombre_estado;
        const stay = stays.get(animal.id_animal);
        render(notice, html`${estado !== ESTADOS.DISPONIBLE ? html`<div class="alert alert-warning">El animal está en estado «${estado}», no «${ESTADOS.DISPONIBLE}». Verifica que corresponde entregarlo en adopción.</div>` : ''}
            ${stay ? html`<div class="alert alert-info">El animal está en un hogar temporal desde el ${formatDate(stay)}. Al registrar la adopción se cerrará esa permanencia.</div>` : ''}`);
        if (stay) form.elements.fecha.min = stay; else form.elements.fecha.removeAttribute('min');
    };
    form.elements.animal.addEventListener('change', showNotice);
    showNotice();

    guardForm(form);
    bindForm(form, {
        collect: (fd) => ({
            idAnimal: Number(fd.get('animal')) || null,
            idAdoptante: Number(fd.get('adoptante')) || null,
            fecha: emptyToNull(fd.get('fecha')),
            observaciones: emptyToNull(fd.get('observaciones')),
        }),
        validate: (v) => validateAdoptionInput(v, byId(v.idAnimal), stays.get(v.idAnimal) ?? null),
        submit: async (v) => {
            const animal = byId(v.idAnimal);
            const adopter = adopters.find((a) => a.id_adoptante === v.idAdoptante);
            // Confirmación de una operación relevante: cambia el estado del animal.
            const ok = await confirmDialog({
                title: 'Confirmar adopción',
                message: html`<p>Se registrará la adopción de <strong>${animalName(animal)}</strong> por <strong>${adopter.nombre}</strong> con fecha ${formatDate(v.fecha)}.</p>
                    <p>El animal pasará al estado «Adoptado» y el cambio quedará en su historial.</p>`,
                confirmLabel: 'Registrar adopción',
            });
            if (!ok) return null;
            return api.registerAdoption(v);
        },
        onSuccess: (idAdopcion) => {
            if (idAdopcion === null) return;
            toast('Adopción registrada. El animal quedó en estado «Adoptado».');
            ctx.navigate('/admin/adopciones');
        },
        busyLabel: 'Registrando…',
        context: 'Registrar adopción',
    });
}
