// Criterios del reporte de pendientes y excepciones (funciones puras, probadas en tests/).
// Se basan solo en datos y reglas existentes en la base académica.
import { ESTADOS } from '../../core/domain.js';

const DAY = 86400000;
const days = (from, to) => Math.floor((Date.parse(to) - Date.parse(from)) / DAY);

/**
 * data: { animals, atenciones, adopciones, seguimientos } (services/reports.js → loadExceptionData)
 * Devuelve [{ tipo, referencia, detalle, href }].
 */
export function computeExceptions({ animals, atenciones, adopciones, seguimientos }, today, { sinSeguimientoDias = 30, sinAtencionDias = 15 } = {}) {
    const out = [];
    const byAnimal = new Map();
    atenciones.forEach((a) => { if (!byAnimal.has(a.id_animal)) byAnimal.set(a.id_animal, []); byAnimal.get(a.id_animal).push(a); });
    const name = (a) => a.nombre?.trim() || `Animal N° ${a.id_animal}`;

    animals.forEach((a) => {
        const estado = a.estado?.nombre_estado;
        const list = byAnimal.get(a.id_animal) ?? [];
        // 1. Control sanitario vencido: un próximo control ya pasó y no hay una atención posterior a esa fecha.
        list.filter((x) => x.proximo_control && x.proximo_control < today)
            .filter((x) => !list.some((y) => y.fecha >= x.proximo_control))
            .forEach((x) => out.push({ tipo: 'Control sanitario vencido', referencia: name(a), detalle: `Control programado para ${x.proximo_control} sin atención posterior.`, href: `#/admin/animales/${a.id_animal}` }));
        // 2. Rescatado o en tratamiento sin ninguna atención registrada después de cierto plazo.
        if ([ESTADOS.RESCATADO, ESTADOS.EN_TRATAMIENTO].includes(estado) && list.length === 0 && days(a.fecha_rescate, today) > sinAtencionDias) {
            out.push({ tipo: 'Sin atención sanitaria', referencia: name(a), detalle: `${estado} hace ${days(a.fecha_rescate, today)} días sin atenciones registradas.`, href: `#/admin/animales/${a.id_animal}` });
        }
        // 3. Disponible para adopción sin microchip registrado.
        if (estado === ESTADOS.DISPONIBLE && !a.microchip) {
            out.push({ tipo: 'Sin microchip', referencia: name(a), detalle: 'Disponible para adopción sin microchip registrado.', href: `#/admin/animales/${a.id_animal}/editar` });
        }
        // 4. Esterilización sin información en animales disponibles o adoptados.
        if ([ESTADOS.DISPONIBLE, ESTADOS.ADOPTADO].includes(estado) && a.estado_esterilizacion === 'Sin información') {
            out.push({ tipo: 'Esterilización sin información', referencia: name(a), detalle: `${estado} sin dato de esterilización.`, href: `#/admin/animales/${a.id_animal}/editar` });
        }
    });

    // 5. Adopción vigente sin seguimiento en los últimos N días.
    adopciones.forEach((d) => {
        const last = seguimientos.filter((s) => s.id_adopcion === d.id_adopcion).map((s) => s.fecha).sort().at(-1);
        const since = last ?? d.fecha_adopcion;
        if (days(since, today) > sinSeguimientoDias) {
            out.push({ tipo: 'Adopción sin seguimiento', referencia: d.animal?.nombre ?? `Adopción N° ${d.id_adopcion}`,
                detalle: `${last ? `Último seguimiento el ${last}` : `Sin seguimientos desde la adopción (${d.fecha_adopcion})`} · ${d.adoptante?.nombre ?? ''}`, href: '#/admin/adopciones' });
        }
    });
    return out;
}
