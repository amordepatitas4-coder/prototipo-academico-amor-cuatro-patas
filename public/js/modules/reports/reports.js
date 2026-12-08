// Reportes internos (salidas): resumen de gestión, detalle de animales y pendientes o excepciones.
// Conserva los tres tipos de la semana 5, ahora con datos de la base académica.
import { html, render, raw, loadingState, errorState, emptyState, pageHeader } from '../../components/ui.js';
import { stateBadge } from '../../components/badges.js';
import { describeError } from '../../core/errors.js';
import { ESTADOS } from '../../core/domain.js';
import { displayText, formatCLP, formatDate, formatLongDate, todayISO } from '../../core/format.js';
import { listAnimals } from '../../services/animals.js';
import { loadCatalogs } from '../../services/catalogs.js';
import { loadSummary, loadExceptionData } from '../../services/reports.js';
import { computeExceptions } from './logic.js';
import { animalName } from '../animals/logic.js';

const TYPES = [['resumen', 'Resumen de gestión'], ['detalle', 'Detalle de animales'], ['excepcion', 'Pendientes y excepciones']];

export async function viewReports(main, ctx) {
    const type = TYPES.some(([k]) => k === ctx.query.get('tipo')) ? ctx.query.get('tipo') : 'resumen';
    render(main, html`<section class="view">${pageHeader('Reportes internos', `Generado el ${formatLongDate()} con los registros actuales del sistema.`,
        html`<button type="button" id="printReport">Imprimir / Guardar PDF</button>`)}
        <form class="toolbar" id="reportType"><label>Tipo de reporte<select name="tipo">${TYPES.map(([k, l]) => html`<option value="${k}" ${k === type ? raw('selected') : ''}>${l}</option>`)}</select></label>
            <button type="submit" class="secondary">Ver reporte</button></form>
        <div data-content>${loadingState()}</div></section>`);
    document.getElementById('printReport').addEventListener('click', () => window.print());
    // Semana 7 (WCAG 3.2.2): cambiar la opción no navega; el reporte se muestra al presionar «Ver reporte».
    document.getElementById('reportType').addEventListener('submit', (e) => {
        e.preventDefault();
        ctx.navigate('/admin/reportes', { tipo: e.currentTarget.elements.tipo.value });
    });
    const box = main.querySelector('[data-content]');
    try {
        if (type === 'resumen') await summary(box, ctx);
        else if (type === 'detalle') await detail(box, ctx);
        else await exceptions(box, ctx);
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(box, errorState(await describeError(err)));
        box.querySelector('[data-retry]').addEventListener('click', () => viewReports(main, ctx));
    }
}

const table = (caption, headers, rows) => html`<div class="table-wrap"><table><caption class="sr-only">${caption}</caption><thead><tr>${headers.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead>
    <tbody>${rows.map((r) => html`<tr>${r.map((c) => html`<td>${c}</td>`)}</tr>`)}</tbody></table></div>`;

async function summary(box, ctx) {
    const d = await loadSummary();
    if (!ctx.isCurrent()) return;
    render(box, html`
        <div class="two-cols">
            <div><h3>Animales</h3>${table('Indicadores de animales', ['Indicador', 'Valor'], [
                ['Animales registrados', d.animales], ...Object.values(ESTADOS).map((e) => [stateBadge(e), d.porEstado[e] ?? 0]),
                ['Atenciones sanitarias registradas', d.atenciones]])}</div>
            <div><h3>Adopciones</h3>${table('Adopciones por estado', ['Estado de la adopción', 'Cantidad'], Object.entries(d.adopcionesPorEstado).map(([k, v]) => [k, v]))}
                <p>Adopciones vigentes: <strong>${d.adopcionesActivas}</strong></p></div>
        </div>
        <h3>Gastos</h3>
        ${table('Gastos por categoría', ['Categoría', 'Total'], [...Object.entries(d.gastosPorCategoria).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, formatCLP(v)]),
            [html`<strong>Total (${d.cantidadGastos} gastos)</strong>`, html`<strong>${formatCLP(d.totalGastos)}</strong>`],
            ['Asignado a animales', formatCLP(d.totalAsignado)], ['Gastos generales (sin asignar)', formatCLP(d.totalGastos - d.totalAsignado)],
            ['Gastos del mes en curso', formatCLP(d.gastosMes)]])}`);
}

async function detail(box, ctx) {
    const [animals, catalogs] = await Promise.all([listAnimals(), loadCatalogs(['estado', 'especie'])]);
    if (!ctx.isCurrent()) return;
    render(box, html`
        <form class="toolbar" id="detailFilters">
            <label>Estado<select name="estado">${raw('<option value="">Todos</option>')}${catalogs.estado.map((e) => html`<option value="${e.id}">${e.nombre}</option>`)}</select></label>
            <label>Especie<select name="especie">${raw('<option value="">Todas</option>')}${catalogs.especie.map((e) => html`<option value="${e.id}">${e.nombre}</option>`)}</select></label>
        </form>
        <p class="result-count" role="status" id="detailCount"></p><div id="detailTable"></div>`);
    const form = document.getElementById('detailFilters');
    const draw = () => {
        const { estado, especie } = Object.fromEntries(new FormData(form).entries());
        const list = animals.filter((a) => (!estado || String(a.id_estado_actual) === estado) && (!especie || String(a.id_especie) === especie));
        document.getElementById('detailCount').textContent = `${list.length} animales`;
        render(document.getElementById('detailTable'), list.length ? table('Detalle de animales según los filtros', ['N°', 'Nombre', 'Especie', 'Sexo', 'Rango etario', 'Estado', 'Rescate', 'Esterilización', 'Microchip'],
            list.map((a) => [a.id_animal, html`<a href="#/admin/animales/${a.id_animal}">${animalName(a)}</a>`, a.especie?.nombre, a.sexo, displayText(a.rango?.nombre),
                stateBadge(a.estado?.nombre_estado), formatDate(a.fecha_rescate), a.estado_esterilizacion, displayText(a.microchip)]))
            : emptyState('No hay animales para estos filtros.'));
    };
    form.addEventListener('change', draw);
    draw();
}

async function exceptions(box, ctx) {
    const data = await loadExceptionData();
    if (!ctx.isCurrent()) return;
    const list = computeExceptions(data, todayISO());
    render(box, html`
        <p class="muted">Criterios: controles sanitarios vencidos sin atención posterior; animales rescatados o en tratamiento sin atenciones después de 15 días;
            animales disponibles sin microchip; disponibles o adoptados sin dato de esterilización; adopciones vigentes sin seguimiento en 30 días.</p>
        ${list.length ? table('Pendientes y excepciones', ['Tipo', 'Referencia', 'Detalle', 'Acción'], list.map((x) => [html`<span class="badge badge-alerta">${x.tipo}</span>`, x.referencia, x.detalle,
            html`<a class="button secondary small" href="${x.href}">Revisar<span class="sr-only"> ${x.referencia}</span></a>`]))
            : emptyState('No hay pendientes ni excepciones.', 'Todos los registros cumplen los criterios revisados.')}`);
}
