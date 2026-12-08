// Panel de indicadores (salida interna). Mantiene el diseño de la semana 5 con datos reales.
import { html, render, loadingState, errorState, pageHeader } from '../../components/ui.js';
import { stateBadge } from '../../components/badges.js';
import { formatCLP, formatDate } from '../../core/format.js';
import { describeError } from '../../core/errors.js';
import { ESTADOS } from '../../core/domain.js';
import { loadDashboard } from '../../services/reports.js';

export async function viewDashboard(main, ctx) {
    render(main, html`<section class="view">${pageHeader('Panel de indicadores', 'Resumen de la gestión de la Fundación con los registros de la base de datos académica.')}
        <div id="dash">${loadingState()}</div></section>`);
    const box = document.getElementById('dash');
    let d;
    try {
        d = await loadDashboard();
    } catch (err) {
        if (!ctx.isCurrent()) return;
        render(box, errorState(await describeError(err)));
        box.querySelector('[data-retry]').addEventListener('click', () => viewDashboard(main, ctx));
        return;
    }
    if (!ctx.isCurrent()) return;
    const order = Object.values(ESTADOS);
    const max = Math.max(1, ...Object.values(d.porEstado));
    render(box, html`
        <div class="grid metrics">
            <div class="card"><span class="metric-icon" aria-hidden="true">🐾</span><h3>Animales registrados</h3><strong>${d.animales}</strong><small>Fichas activas</small></div>
            <div class="card"><span class="metric-icon" aria-hidden="true">✚</span><h3>Atenciones sanitarias</h3><strong>${d.atenciones}</strong><small>Total registrado</small></div>
            <div class="card"><span class="metric-icon" aria-hidden="true">♡</span><h3>Adopciones vigentes</h3><strong>${d.adopcionesActivas}</strong><small>Sin fecha de finalización</small></div>
            <div class="card"><span class="metric-icon" aria-hidden="true">$</span><h3>Gastos del mes</h3><strong>${formatCLP(d.gastosMes)}</strong><small>Mes en curso</small></div>
        </div>
        <div class="two-cols">
            <div class="overview">
                <h3>Animales por estado</h3>
                <p>Cantidad de fichas activas según su estado actual.</p>
                ${order.map((estado) => { const n = d.porEstado[estado] ?? 0; return html`
                    <div class="bar-row"><span>${estado}</span><div class="track" role="img" aria-label="${estado}: ${n}">
                        <i class="w-${Math.round((n / max) * 20) * 5}"></i></div><b>${n}</b></div>`; })}
                <a class="button secondary" href="#/admin/reportes">Consultar reportes</a>
            </div>
            <div class="overview">
                <h3>Próximos controles sanitarios</h3>
                ${d.controles.length ? html`<div class="table-wrap"><table><caption class="sr-only">Próximos controles sanitarios</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Animal</th><th scope="col">Atención</th></tr></thead><tbody>
                    ${d.controles.map((c) => html`<tr><td>${formatDate(c.proximo_control)}</td>
                        <td><a href="#/admin/animales/${c.animal?.id_animal}">${c.animal?.nombre ?? 'Sin nombre'}</a></td><td>${c.tipo?.nombre}</td></tr>`)}</tbody></table></div>`
                    : html`<p>No hay controles programados desde hoy.</p>`}
                <p class="actions"><a class="button" href="#/admin/animales/nuevo">Registrar animal</a> <a class="button secondary" href="#/admin/atenciones/nueva">Registrar atención</a></p>
            </div>
        </div>
        <p class="result-count">Estados: ${order.map((e) => html`${stateBadge(e)} `)}</p>`);
}
