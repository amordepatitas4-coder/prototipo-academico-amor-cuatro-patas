// Gestión de animales: listado con búsqueda, registro (RPC registrar_animal), edición y ficha.
// Sin Google Drive: el registro no crea carpetas ni muestra avisos de servicios externos.
import { html, render, raw, loadingState, errorState, emptyState, pageHeader, toast } from '../../components/ui.js';
import { field, selectField, textareaField, requiredHint, formActions } from '../../components/fields.js';
import { stateBadge, controlBadge } from '../../components/badges.js';
import { restoreFilters, syncFilters, listHref } from '../../core/list-state.js';
import { guardForm } from '../../core/unsaved.js';
import { bindForm } from '../../core/forms.js';
import { describeError } from '../../core/errors.js';
import { displayText, formatDate, formatDateTime, todayISO } from '../../core/format.js';
import { optimizeToWebp, ACCEPTED_IMAGE_TYPES } from '../../core/images.js';
import { loadCatalogs, selectable } from '../../services/catalogs.js';
import * as api from '../../services/animals.js';
import { listAttentions } from '../../services/health.js';
import {
    applyFilters, collectAnimal, animalName, controlStatus,
    SEXOS, TAMANOS, REGISTRO_NACIONAL, ESTERILIZACION, ESTERILIZACION_DEFAULT,
} from './logic.js';
import { validateAnimalInput } from './rules.js';

async function failed(main, ctx, err, retry) {
    if (!ctx.isCurrent()) return;
    const box = main.querySelector('[data-content]') ?? main;
    render(box, errorState(await describeError(err)));
    box.querySelector('[data-retry]')?.addEventListener('click', retry);
}

// ------------------------------------------------------------ listado y búsqueda
export async function viewAnimals(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Animales', 'Fichas de los animales rescatados.',
        html`<a class="button" href="#/admin/animales/nuevo">Registrar animal</a>`)}<div data-content>${loadingState()}</div></section>`);
    let animals; let catalogs;
    try {
        [animals, catalogs] = await Promise.all([api.listAnimals(), loadCatalogs(['estado', 'especie'])]);
    } catch (err) { return failed(main, ctx, err, () => viewAnimals(main, ctx)); }
    if (!ctx.isCurrent()) return;

    const box = main.querySelector('[data-content]');
    render(box, html`
        <form class="toolbar" role="search" id="animalFilters">
            <label>Buscar por nombre o microchip<input type="search" name="q" autocomplete="off" placeholder="Ej.: Luna o 900000000000001"></label>
            <label>Estado<select name="estado">${raw('<option value="">Todos</option>')}${catalogs.estado.map((e) => html`<option value="${e.id}">${e.nombre}</option>`)}</select></label>
            <label>Especie<select name="especie">${raw('<option value="">Todas</option>')}${catalogs.especie.map((e) => html`<option value="${e.id}">${e.nombre}</option>`)}</select></label>
        </form>
        <p class="result-count" role="status" id="animalCount"></p>
        <div class="table-wrap" id="animalTable"></div>`);

    const form = document.getElementById('animalFilters');
    restoreFilters(form, ctx.query);
    const draw = () => {
        syncFilters(form, ctx.path);
        const f = Object.fromEntries(new FormData(form).entries());
        const list = applyFilters(animals, f);
        document.getElementById('animalCount').textContent = `${list.length} de ${animals.length} animales`;
        render(document.getElementById('animalTable'), list.length ? html`<table><caption class="sr-only">Animales registrados</caption>
            <thead><tr><th scope="col">N°</th><th scope="col">Nombre</th><th scope="col">Especie</th><th scope="col">Sexo</th>
                <th scope="col">Estado</th><th scope="col">Rescate</th><th scope="col">Microchip</th><th scope="col">Acciones</th></tr></thead>
            <tbody>${list.map((a) => html`<tr>
                <td>${a.id_animal}</td><td>${animalName(a)}</td><td>${a.especie?.nombre}</td><td>${a.sexo}</td>
                <td>${stateBadge(a.estado?.nombre_estado)}</td><td>${formatDate(a.fecha_rescate)}</td><td>${displayText(a.microchip)}</td>
                <td class="row-actions"><a class="button secondary small" href="#/admin/animales/${a.id_animal}">Ver<span class="sr-only"> ficha de ${animalName(a)}</span></a>
                    <a class="button secondary small" href="#/admin/animales/${a.id_animal}/editar">Editar<span class="sr-only"> a ${animalName(a)}</span></a></td></tr>`)}</tbody></table>`
            : emptyState(animals.length ? 'No hay animales que coincidan con la búsqueda.' : 'Aún no hay animales registrados.'));
    };
    form.addEventListener('input', draw);
    form.addEventListener('submit', (e) => e.preventDefault());
    draw();
}

// ------------------------------------------------------------ registro y edición
export async function viewAnimalForm(main, ctx) {
    const id = ctx.params.id ? Number(ctx.params.id) : null;
    const title = id ? 'Editar animal' : 'Registrar animal';
    render(main, html`<section class="view">${pageHeader(title, id ? 'Solo se modifican los datos descriptivos; el estado cambia mediante los procesos del sistema.' : 'El sistema asigna el número de ficha y el estado inicial «Rescatado».')}<div data-content>${loadingState()}</div></section>`);
    let catalogs; let animal = null;
    try {
        [catalogs, animal] = await Promise.all([loadCatalogs(['especie', 'rango_etario']), id ? api.getAnimal(id) : null]);
    } catch (err) { return failed(main, ctx, err, () => viewAnimalForm(main, ctx)); }
    if (!ctx.isCurrent()) return;
    if (id && !animal) { render(main.querySelector('[data-content]'), emptyState('No se encontró el animal.')); return; }

    const v = animal ?? { estado_esterilizacion: ESTERILIZACION_DEFAULT };
    const today = todayISO();
    const cancel = id ? `#/admin/animales/${id}` : '#/admin/animales';
    render(main.querySelector('[data-content]'), html`
        <form class="form" id="animalForm" novalidate>
            ${requiredHint}
            <fieldset><legend>Identificación</legend><div class="form-grid">
                ${field({ label: 'Nombre', name: 'nombre', value: v.nombre, help: 'Opcional si aún no tiene nombre.', attrs: 'maxlength="100" autocomplete="off"' })}
                ${selectField({ label: 'Especie', name: 'id_especie', required: true, items: selectable(catalogs.especie, v.id_especie), value: v.id_especie })}
                ${selectField({ label: 'Sexo', name: 'sexo', required: true, items: SEXOS, value: v.sexo })}
                ${selectField({ label: 'Rango etario', name: 'id_rango_etario', items: selectable(catalogs.rango_etario, v.id_rango_etario), value: v.id_rango_etario, placeholder: 'Sin especificar' })}
                ${selectField({ label: 'Tamaño', name: 'tamano', items: TAMANOS, value: v.tamaño, placeholder: 'Sin especificar' })}
                ${field({ label: 'Fecha de nacimiento', name: 'fecha_nacimiento', type: 'date', value: v.fecha_nacimiento, help: 'Opcional. No puede ser posterior al rescate.', attrs: `max="${today}"` })}
            </div></fieldset>
            <fieldset><legend>Rescate</legend><div class="form-grid">
                ${field({ label: 'Fecha de rescate', name: 'fecha_rescate', type: 'date', value: v.fecha_rescate ?? (id ? '' : today), required: true, attrs: `max="${today}"` })}
                ${field({ label: 'Lugar de rescate', name: 'lugar_rescate', value: v.lugar_rescate, attrs: 'maxlength="255"' })}
                ${id ? html`<div class="field"><label for="f-estado">Estado actual</label><input id="f-estado" value="${animal.estado?.nombre_estado}" readonly aria-describedby="f-estado-help">
                    <p class="help" id="f-estado-help">Se actualiza al registrar una adopción u otro proceso.</p></div>` : ''}
            </div></fieldset>
            <fieldset><legend>Identificación oficial y salud</legend><div class="form-grid">
                ${field({ label: 'Microchip', name: 'microchip', value: v.microchip, help: 'Opcional. Exactamente 15 dígitos, sin espacios ni guiones.', attrs: 'inputmode="numeric" maxlength="15" pattern="[0-9]{15}" autocomplete="off"' })}
                ${selectField({ label: 'Registro Nacional', name: 'estado_registro_nacional', items: REGISTRO_NACIONAL, value: v.estado_registro_nacional, placeholder: 'Sin especificar' })}
                ${selectField({ label: 'Esterilización', name: 'estado_esterilizacion', items: ESTERILIZACION, value: v.estado_esterilizacion, placeholder: null })}
            </div></fieldset>
            <fieldset><legend>Descripción</legend><div class="form-grid">
                ${textareaField({ label: 'Características', name: 'caracteristicas', value: v.caracteristicas })}
                ${textareaField({ label: 'Personalidad', name: 'personalidad', value: v.personalidad })}
                ${textareaField({ label: 'Historia del rescate', name: 'historia_rescate', value: v.historia_rescate })}
                ${textareaField({ label: 'Observaciones internas', name: 'observaciones', value: v.observaciones })}
            </div></fieldset>
            <fieldset><legend>Fotografía principal</legend><div class="form-grid">
                ${field({ label: v.foto_principal_path ? 'Reemplazar fotografía' : 'Fotografía', name: 'foto', type: 'file', help: 'Opcional. JPG, PNG o WebP; se optimiza automáticamente antes de guardarla.', attrs: `accept="${ACCEPTED_IMAGE_TYPES.join(',')}"` })}
            </div></fieldset>
            ${formActions(id ? 'Guardar cambios' : 'Registrar animal', cancel)}
        </form>`);

    const animalForm = document.getElementById('animalForm');
    guardForm(animalForm);
    bindForm(animalForm, {
        collect: (fd) => ({ values: collectAnimal(fd), foto: fd.get('foto') }),
        validate: ({ values, foto }) => validateAnimalInput(values, foto),
        submit: async ({ values }) => (id ? (await api.updateAnimal(id, values), id) : api.registerAnimal(values)),
        onSuccess: async (idAnimal, { foto }) => {
            toast(id ? 'Cambios guardados.' : `Animal registrado con la ficha N° ${idAnimal} y el estado inicial «Rescatado».`, 'success', { persist: !id });
            if (foto instanceof File && foto.size > 0) {
                try {
                    const webp = await optimizeToWebp(foto, { maxSide: api.PHOTO_MAX_SIDE, maxBytes: api.PHOTO_MAX_BYTES });
                    await api.uploadPhoto(idAnimal, webp);
                } catch (err) {
                    // El animal ya quedó guardado: se informa sin presentar todo el proceso como fallido.
                    toast(`El animal se guardó, pero la fotografía no: ${await describeError(err)} Puedes cargarla desde «Editar».`, 'warning');
                }
            }
            ctx.navigate(`/admin/animales/${idAnimal}`);
        },
        busyLabel: id ? 'Guardando…' : 'Registrando…',
        context: title,
    });
}

// ------------------------------------------------------------ ficha
export async function viewAnimalDetail(main, ctx) {
    const id = Number(ctx.params.id);
    render(main, html`<section class="view"><div data-content>${loadingState()}</div></section>`);
    let animal; let history; let attentions;
    try {
        [animal, history, attentions] = await Promise.all([api.getAnimal(id), api.getStateHistory(id), listAttentions({ idAnimal: id })]);
    } catch (err) { return failed(main, ctx, err, () => viewAnimalDetail(main, ctx)); }
    if (!ctx.isCurrent()) return;
    if (!animal) { render(main.querySelector('[data-content]'), emptyState('No se encontró el animal.')); return; }
    const photoUrl = await api.signedPhotoUrl(animal.foto_principal_path);
    if (!ctx.isCurrent()) return;

    render(main.querySelector('[data-content]'), html`
        <a class="back-link" href="${listHref('/admin/animales')}"><span aria-hidden="true">← </span>Volver al listado de animales</a>
        ${pageHeader(animalName(animal), html`Ficha N° ${animal.id_animal} · ${stateBadge(animal.estado?.nombre_estado)}`,
            html`<a class="button secondary" href="#/admin/animales/${id}/editar">Editar<span class="sr-only"> ficha</span></a>
                 <a class="button" href="#/admin/atenciones/nueva?animal=${id}">Registrar atención</a>`)}
        <div class="two-cols">
            <dl class="kv">
                <dt>Especie</dt><dd>${animal.especie?.nombre}</dd><dt>Sexo</dt><dd>${animal.sexo}</dd>
                <dt>Rango etario</dt><dd>${displayText(animal.rango?.nombre)}</dd><dt>Tamaño</dt><dd>${displayText(animal.tamaño)}</dd>
                <dt>Nacimiento</dt><dd>${formatDate(animal.fecha_nacimiento)}</dd><dt>Rescate</dt><dd>${formatDate(animal.fecha_rescate)} · ${displayText(animal.lugar_rescate)}</dd>
                <dt>Microchip</dt><dd>${displayText(animal.microchip)}</dd><dt>Registro Nacional</dt><dd>${displayText(animal.estado_registro_nacional)}</dd>
                <dt>Esterilización</dt><dd>${animal.estado_esterilizacion}</dd><dt>Características</dt><dd>${displayText(animal.caracteristicas)}</dd>
                <dt>Personalidad</dt><dd>${displayText(animal.personalidad)}</dd><dt>Historia</dt><dd>${displayText(animal.historia_rescate)}</dd>
                <dt>Observaciones</dt><dd>${displayText(animal.observaciones)}</dd><dt>Registrado</dt><dd>${formatDateTime(animal.fecha_registro)}</dd>
            </dl>
            <div>${photoUrl ? html`<img class="photo" src="${photoUrl}" alt="Fotografía de ${animalName(animal)}">` : html`<div class="photo" role="img" aria-label="Sin fotografía">🐾</div>`}</div>
        </div>
        <h3>Historial de estados</h3>
        <div class="table-wrap"><table><caption class="sr-only">Historial de estados</caption><thead><tr><th scope="col">Estado</th><th scope="col">Desde</th><th scope="col">Hasta</th><th scope="col">Motivo</th></tr></thead><tbody>
            ${history.map((h) => html`<tr><td>${stateBadge(h.estado?.nombre_estado)}</td><td>${formatDateTime(h.fecha_inicio)}</td>
                <td>${h.fecha_fin ? formatDateTime(h.fecha_fin) : 'Vigente'}</td><td>${displayText(h.motivo_cambio)}</td></tr>`)}</tbody></table></div>
        <h3>Historial sanitario</h3>
        ${attentions.length ? html`<div class="table-wrap"><table><caption class="sr-only">Atenciones sanitarias del animal</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Tipo</th><th scope="col">Veterinario</th><th scope="col">Tratamiento</th><th scope="col">Próximo control</th><th scope="col">Acciones</th></tr></thead><tbody>
            ${attentions.map((a) => html`<tr><td>${formatDate(a.fecha)}</td><td>${a.tipo?.nombre}</td><td>${displayText(a.veterinario)}</td><td>${displayText(a.tratamiento)}</td>
                <td>${formatDate(a.proximo_control)} ${controlBadge(controlStatus(a.proximo_control))}</td>
                <td><a class="button secondary small" href="#/admin/atenciones/${a.id_atencion_sanitaria}/editar">Editar<span class="sr-only"> atención del ${formatDate(a.fecha)}</span></a></td></tr>`)}</tbody></table></div>`
            : html`<p>Sin atenciones registradas.</p>`}`);
}
