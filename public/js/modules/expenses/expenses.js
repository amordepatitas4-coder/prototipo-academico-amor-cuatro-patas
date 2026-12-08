// Gastos: listado con filtros, registro con asignación opcional a animales, edición y detalle.
// La asignación usa la RPC asignar_gasto_animal (bloquea el gasto e impide superar su monto).
// La edición impide en la interfaz bajar el monto por debajo de lo ya asignado: la base de datos
// no tiene esa restricción al actualizar el gasto (limitación documentada en docs/semana6).
import { html, render, raw, loadingState, errorState, emptyState, pageHeader, toast } from '../../components/ui.js';
import { field, selectField, textareaField, requiredHint, formActions } from '../../components/fields.js';
import { restoreFilters, syncFilters, listHref } from '../../core/list-state.js';
import { guardForm } from '../../core/unsaved.js';
import { bindForm } from '../../core/forms.js';
import { describeError } from '../../core/errors.js';
import { displayText, formatCLP, formatDate, todayISO } from '../../core/format.js';
import { loadCatalog, selectable } from '../../services/catalogs.js';
import { listAnimals } from '../../services/animals.js';
import * as api from '../../services/expenses.js';
import { collectExpense, parseAmount, summarize } from './logic.js';
import { collectAllocations, allocationErrors, validateExpenseInput } from './rules.js';
import { animalName } from '../animals/logic.js';

const assigned = (g) => g.asignaciones.reduce((s, a) => s + Number(a.monto_asignado), 0);

async function showError(main, ctx, err, retry) {
    if (!ctx.isCurrent()) return;
    render(main.querySelector('[data-content]'), errorState(await describeError(err)));
    main.querySelector('[data-retry]')?.addEventListener('click', retry);
}

export async function viewExpenses(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Gastos', 'Gastos de la Fundación y su distribución entre animales.',
        html`<a class="button" href="#/admin/gastos/nuevo">Registrar gasto</a>`)}<div data-content>${loadingState()}</div></section>`);
    let rows; let categorias;
    try { [rows, categorias] = await Promise.all([api.listExpenses(), loadCatalog('categoria_gasto')]); } catch (err) { return showError(main, ctx, err, () => viewExpenses(main, ctx)); }
    if (!ctx.isCurrent()) return;
    render(main.querySelector('[data-content]'), html`
        <form class="toolbar" id="expenseFilters">
            <label>Categoría<select name="categoria">${raw('<option value="">Todas</option>')}${categorias.map((c) => html`<option value="${c.id}">${c.nombre}</option>`)}</select></label>
            <label>Desde<input type="date" name="desde"></label>
            <label>Hasta<input type="date" name="hasta"></label>
        </form>
        <p class="result-count" role="status" id="expenseCount"></p>
        <div class="table-wrap" id="expenseTable"></div>`);
    const form = document.getElementById('expenseFilters');
    restoreFilters(form, ctx.query);
    const draw = () => {
        syncFilters(form, ctx.path);
        const { categoria, desde, hasta } = Object.fromEntries(new FormData(form).entries());
        const list = rows.filter((g) => (!categoria || String(g.id_categoria_gasto) === categoria)
            && (!desde || g.fecha >= desde) && (!hasta || g.fecha <= hasta));
        const total = list.reduce((s, g) => s + Number(g.monto), 0);
        document.getElementById('expenseCount').textContent = `${list.length} gastos · total ${formatCLP(total)}`;
        render(document.getElementById('expenseTable'), list.length ? html`<table><caption class="sr-only">Gastos registrados</caption>
            <thead><tr><th scope="col">Fecha</th><th scope="col">Categoría</th><th scope="col">Descripción</th><th scope="col" class="num">Monto</th>
                <th scope="col" class="num">Asignado a animales</th><th scope="col">Acciones</th></tr></thead>
            <tbody>${list.map((g) => html`<tr><td>${formatDate(g.fecha)}</td><td>${g.categoria?.nombre}</td><td>${g.descripcion}</td>
                <td class="num">${formatCLP(g.monto)}</td><td class="num">${formatCLP(assigned(g))}</td>
                <td class="row-actions"><a class="button secondary small" href="#/admin/gastos/${g.id_gasto}">Ver<span class="sr-only"> gasto ${g.descripcion}</span></a>
                <a class="button secondary small" href="#/admin/gastos/${g.id_gasto}/editar">Editar<span class="sr-only"> gasto ${g.descripcion}</span></a></td></tr>`)}</tbody>
            <tfoot><tr><td colspan="3">Total</td><td class="num">${formatCLP(total)}</td><td class="num">${formatCLP(list.reduce((s, g) => s + assigned(g), 0))}</td><td></td></tr></tfoot></table>`
            : emptyState('No hay gastos para estos filtros.'));
    };
    form.addEventListener('input', draw);
    draw();
}

export async function viewExpenseForm(main, ctx) {
    const id = ctx.params.id ? Number(ctx.params.id) : null;
    const title = id ? 'Editar gasto' : 'Registrar gasto';
    render(main, html`<section class="view">${pageHeader(title, 'El monto se ingresa en pesos chilenos, sin decimales.')}<div data-content>${loadingState()}</div></section>`);
    let categorias; let animals; let row = null;
    try {
        [categorias, animals, row] = await Promise.all([loadCatalog('categoria_gasto'), id ? [] : listAnimals(), id ? api.getExpense(id) : null]);
    } catch (err) { return showError(main, ctx, err, () => viewExpenseForm(main, ctx)); }
    if (!ctx.isCurrent()) return;
    if (id && !row) { render(main.querySelector('[data-content]'), emptyState('No se encontró el gasto.')); return; }
    const v = row ?? { fecha: todayISO() };
    const minimo = row ? assigned(row) : 0;
    const today = todayISO();
    const animalItems = animals.map((a) => ({ value: a.id_animal, label: `${animalName(a)} (N° ${a.id_animal})` }));

    render(main.querySelector('[data-content]'), html`
        <form class="form" id="expenseForm" novalidate>
            ${requiredHint}
            <fieldset><legend>Gasto</legend><div class="form-grid">
                ${field({ label: 'Fecha', name: 'fecha', type: 'date', value: v.fecha, required: true, attrs: `max="${today}"` })}
                ${selectField({ label: 'Categoría', name: 'categoria', required: true, items: selectable(categorias, v.id_categoria_gasto), value: v.id_categoria_gasto })}
                ${field({ label: 'Monto total (CLP)', name: 'monto', value: v.monto, required: true, attrs: 'inputmode="numeric" autocomplete="off"',
                    help: minimo ? `Entero mayor que cero. No puede ser menor que lo ya asignado (${formatCLP(minimo)}).` : 'Entero mayor que cero; se aceptan puntos de miles (ej.: 25.000).' })}
                ${field({ label: 'Descripción', name: 'descripcion', value: v.descripcion, required: true, full: true, attrs: 'maxlength="500"' })}
                ${textareaField({ label: 'Observaciones', name: 'observaciones', value: v.observaciones })}
            </div></fieldset>
            ${id ? '' : html`<fieldset><legend>Asignación a animales (opcional)</legend>
                <p class="help">Distribuye el gasto entre animales. La suma no puede superar el monto total; el saldo queda como gasto general.</p>
                <div id="allocations"></div>
                <button type="button" class="secondary small" id="addAllocation">+ Agregar animal</button>
                <p class="result-count" id="allocationSummary" aria-live="polite"></p></fieldset>`}
            ${formActions(id ? 'Guardar cambios' : 'Registrar gasto', id ? `#/admin/gastos/${id}` : '#/admin/gastos')}
        </form>`);

    const form = document.getElementById('expenseForm');
    let next = 0;
    const updateSummary = () => {
        const summary = document.getElementById('allocationSummary');
        if (!summary) return;
        const fd = new FormData(form);
        const s = summarize(parseAmount(fd.get('monto')) ?? 0, collectAllocations(fd).map((r) => r.monto));
        summary.textContent = `Asignado ${formatCLP(s.asignado)} de ${formatCLP(s.total)} · ${s.excede ? `excede en ${formatCLP(-s.restante)}` : `saldo general ${formatCLP(s.restante)}`}`;
    };
    document.getElementById('addAllocation')?.addEventListener('click', () => {
        const i = next++;
        const wrap = document.createElement('div');
        wrap.className = 'allocation-row';
        render(wrap, html`${selectField({ label: `Animal ${i + 1}`, name: `alloc_animal_${i}`, items: animalItems })}
            ${field({ label: 'Monto asignado', name: `alloc_monto_${i}`, attrs: 'inputmode="numeric" autocomplete="off"' })}
            <button type="button" class="secondary small" >Quitar<span class="sr-only"> animal ${i + 1}</span></button>`);
        wrap.querySelector('button').addEventListener('click', () => { wrap.remove(); updateSummary(); });
        document.getElementById('allocations').append(wrap);
        wrap.querySelector('select').focus();
        updateSummary();
    });
    form.addEventListener('input', updateSummary);

    guardForm(form);
    bindForm(form, {
        collect: (fd) => ({ values: collectExpense(fd), rows: collectAllocations(fd) }),
        validate: ({ values, rows }) => ({ ...validateExpenseInput(values, minimo), ...(values.monto && rows.length ? allocationErrors(values.monto, rows) : {}) }),
        submit: async ({ values, rows }) => {
            if (id) { await api.updateExpense(id, values); return { idGasto: id, failed: 0 }; }
            const idGasto = await api.createExpense(values);
            let failed = 0;
            for (const r of rows) {
                // El gasto ya existe: una asignación fallida no deshace el registro (se informa y se puede reintentar).
                try { await api.assignExpense(idGasto, r.idAnimal, r.monto); } catch (err) { failed += 1; console.error('[Asignación]', err); }
            }
            return { idGasto, failed };
        },
        onSuccess: ({ idGasto, failed }) => {
            if (failed) toast(`El gasto se registró, pero ${failed} asignación(es) no se pudieron guardar. Revísalas en el detalle del gasto.`, 'warning');
            else toast(id ? 'Gasto actualizado.' : 'Gasto registrado.');
            ctx.navigate(`/admin/gastos/${idGasto}`);
        },
        busyLabel: 'Guardando…',
        context: title,
    });
}

export async function viewExpenseDetail(main, ctx) {
    const id = Number(ctx.params.id);
    render(main, html`<section class="view"><div data-content>${loadingState()}</div></section>`);
    let g; let animals;
    try { [g, animals] = await Promise.all([api.getExpense(id), listAnimals()]); } catch (err) { return showError(main, ctx, err, () => viewExpenseDetail(main, ctx)); }
    if (!ctx.isCurrent()) return;
    if (!g) { render(main.querySelector('[data-content]'), emptyState('No se encontró el gasto.')); return; }
    const s = summarize(g.monto, g.asignaciones.map((a) => a.monto_asignado));
    const used = new Set(g.asignaciones.map((a) => a.id_animal));
    const available = animals.filter((a) => !used.has(a.id_animal));

    render(main.querySelector('[data-content]'), html`
        <a class="back-link" href="${listHref('/admin/gastos')}"><span aria-hidden="true">← </span>Volver al listado de gastos</a>
        ${pageHeader(g.descripcion, `Gasto N° ${g.id_gasto} · ${g.categoria?.nombre} · ${formatDate(g.fecha)}`,
            html`<a class="button secondary" href="#/admin/gastos/${id}/editar">Editar<span class="sr-only"> gasto</span></a>`)}
        <div class="grid metrics">
            <div class="card"><h3>Monto total</h3><strong>${formatCLP(s.total)}</strong></div>
            <div class="card"><h3>Asignado a animales</h3><strong>${formatCLP(s.asignado)}</strong></div>
            <div class="card"><h3>Saldo general</h3><strong>${formatCLP(s.restante)}</strong></div>
        </div>
        <p>${displayText(g.observaciones)}</p>
        <h3>Asignaciones</h3>
        ${g.asignaciones.length ? html`<div class="table-wrap"><table><caption class="sr-only">Asignación del gasto a animales</caption><thead><tr><th scope="col">Animal</th><th scope="col" class="num">Monto asignado</th></tr></thead><tbody>
            ${g.asignaciones.map((a) => html`<tr><td><a href="#/admin/animales/${a.id_animal}">${animalName(a.animal)}</a></td><td class="num">${formatCLP(a.monto_asignado)}</td></tr>`)}</tbody></table></div>`
            : html`<p>El gasto no está asignado a animales (gasto general).</p>`}
        ${s.restante > 0 && available.length ? html`<form class="form" id="assignForm" novalidate>
            <fieldset><legend>Asignar a un animal</legend>
                <div class="allocation-row">
                    ${selectField({ label: 'Animal', name: 'alloc_animal_0', required: true, items: available.map((a) => ({ value: a.id_animal, label: `${animalName(a)} (N° ${a.id_animal})` })) })}
                    ${field({ label: 'Monto asignado', name: 'alloc_monto_0', required: true, help: `Disponible: ${formatCLP(s.restante)}`, attrs: 'inputmode="numeric" autocomplete="off"' })}
                    <button type="submit">Asignar</button>
                </div></fieldset></form>` : ''}`);

    const form = document.getElementById('assignForm');
    if (!form) return;
    guardForm(form);
    bindForm(form, {
        collect: (fd) => collectAllocations(fd),
        validate: (rows) => allocationErrors(Number(g.monto), rows, s.asignado),
        submit: ([r]) => api.assignExpense(id, r.idAnimal, r.monto),
        onSuccess: () => { toast('Asignación registrada.'); viewExpenseDetail(main, ctx); },
        busyLabel: 'Asignando…',
        context: 'Asignar gasto',
    });
}
