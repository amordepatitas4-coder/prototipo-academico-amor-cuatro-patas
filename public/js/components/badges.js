// Insignias de estado. Basado en frontend/js/core/badges.js del sistema original.
import { html } from './ui.js';
import { ESTADOS } from '../core/domain.js';

const STATE_CLASS = {
    [ESTADOS.RESCATADO]: 'badge-rescatado',
    [ESTADOS.EN_TRATAMIENTO]: 'badge-tratamiento',
    [ESTADOS.EN_HOGAR]: 'badge-hogar',
    [ESTADOS.DISPONIBLE]: 'badge-disponible',
    [ESTADOS.ADOPTADO]: 'badge-adoptado',
};

export const stateBadge = (nombre) => html`<span class="badge ${STATE_CLASS[nombre] ?? ''}">${nombre ?? '—'}</span>`;

export function adoptionBadge(nombre) {
    const cls = nombre === 'Activa' ? 'badge-ok' : nombre === 'Devuelto' ? 'badge-alerta' : '';
    return html`<span class="badge ${cls}">${nombre ?? '—'}</span>`;
}

/** Próximo control: pasado (alerta), próximo (≤ 7 días) o programado. */
export function controlBadge(status) {
    if (status === 'pasado') return html`<span class="badge badge-alerta">Vencido</span>`;
    if (status === 'proximo') return html`<span class="badge badge-rescatado">Próximo</span>`;
    if (status === 'programado') return html`<span class="badge badge-ok">Programado</span>`;
    return '';
}
