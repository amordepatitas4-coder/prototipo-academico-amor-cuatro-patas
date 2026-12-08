// Capa de aplicación: arranque, sesión, rutas, protección del área administrativa y navegación.
import { configured, supabase } from './config/supabase-client.js';
import { createRouter } from './core/router.js';
import { createSession } from './core/session.js';
import { html, render, loadingState, toast, confirmDialog } from './components/ui.js';
import { hasUnsavedChanges, releaseForm } from './core/unsaved.js';
import { initA11yPanel } from './components/a11y-panel.js';
import * as portal from './modules/public/portal.js';
import { viewLogin } from './modules/auth/login.js';
import { viewDashboard } from './modules/dashboard/dashboard.js';
import { viewAnimals, viewAnimalForm, viewAnimalDetail } from './modules/animals/animals.js';
import { viewAttentions, viewAttentionForm } from './modules/health/health.js';
import { viewAdopters, viewAdopterForm } from './modules/adopters/adopters.js';
import { viewAdoptions, viewAdoptionForm } from './modules/adoptions/adoptions.js';
import { viewExpenses, viewExpenseForm, viewExpenseDetail } from './modules/expenses/expenses.js';
import { viewReports } from './modules/reports/reports.js';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const headerActions = document.getElementById('headerActions');

const ROUTES = [
    { title: 'Inicio', path: '/', view: portal.viewHome, area: 'public' },
    { title: 'Aportes solidarios', path: '/aportes', view: portal.viewCatalog, area: 'public' },
    { title: 'Tu carrito', path: '/carrito', view: portal.viewCart, area: 'public' },
    { title: 'Resultado del pago de prueba', path: '/pago', view: portal.viewPayment, area: 'public' },
    { title: 'Comprobantes de aportes', path: '/comprobantes', view: portal.viewReceipts, area: 'public' },
    { title: 'Iniciar sesión', path: '/login', view: viewLogin, area: 'login' },
    { title: 'Panel de gestión', path: '/admin', view: viewDashboard, area: 'admin' },
    { title: 'Animales', path: '/admin/animales', view: viewAnimals, area: 'admin' },
    { title: 'Registrar animal', path: '/admin/animales/nuevo', view: viewAnimalForm, area: 'admin' },
    { title: 'Editar animal', path: '/admin/animales/:id/editar', view: viewAnimalForm, area: 'admin' },
    { title: 'Ficha del animal', path: '/admin/animales/:id', view: viewAnimalDetail, area: 'admin' },
    { title: 'Atenciones sanitarias', path: '/admin/atenciones', view: viewAttentions, area: 'admin' },
    { title: 'Registrar atención sanitaria', path: '/admin/atenciones/nueva', view: viewAttentionForm, area: 'admin' },
    { title: 'Editar atención sanitaria', path: '/admin/atenciones/:id/editar', view: viewAttentionForm, area: 'admin' },
    { title: 'Adoptantes', path: '/admin/adoptantes', view: viewAdopters, area: 'admin' },
    { title: 'Registrar adoptante', path: '/admin/adoptantes/nuevo', view: viewAdopterForm, area: 'admin' },
    { title: 'Editar adoptante', path: '/admin/adoptantes/:id/editar', view: viewAdopterForm, area: 'admin' },
    { title: 'Adopciones', path: '/admin/adopciones', view: viewAdoptions, area: 'admin' },
    { title: 'Registrar adopción', path: '/admin/adopciones/nueva', view: viewAdoptionForm, area: 'admin' },
    { title: 'Gastos', path: '/admin/gastos', view: viewExpenses, area: 'admin' },
    { title: 'Registrar gasto', path: '/admin/gastos/nuevo', view: viewExpenseForm, area: 'admin' },
    { title: 'Editar gasto', path: '/admin/gastos/:id/editar', view: viewExpenseForm, area: 'admin' },
    { title: 'Detalle del gasto', path: '/admin/gastos/:id', view: viewExpenseDetail, area: 'admin' },
    { title: 'Reportes internos', path: '/admin/reportes', view: viewReports, area: 'admin' },
];

const PUBLIC_NAV = [['/', 'Inicio'], ['/aportes', 'Aportes solidarios'], ['/comprobantes', 'Comprobantes']];
const ADMIN_NAV = [['/admin', 'Panel'], ['/admin/animales', 'Animales'], ['/admin/atenciones', 'Atenciones'],
    ['/admin/adoptantes', 'Adoptantes'], ['/admin/adopciones', 'Adopciones'], ['/admin/gastos', 'Gastos'], ['/admin/reportes', 'Reportes']];

const session = supabase ? createSession(supabase) : null;
let current = null;   // última ruta resuelta
let renderSeq = 0;    // descarta vistas cuya carga terminó después de navegar a otra

const SITE = 'Amor de Cuatro Patas';
let lastHash = window.location.hash;

// Semana 7 (Nielsen: prevención de errores). Si se sale de un formulario con cambios sin guardar,
// se pide confirmación; al cancelar se restituye la dirección y el formulario sigue intacto.
async function resolveRoute(r) {
    if (window.location.hash !== lastHash && hasUnsavedChanges()) {
        const leave = await confirmDialog({
            title: 'Hay cambios sin guardar',
            message: html`<p>Si sales ahora, se perderán los datos ingresados en el formulario.</p>`,
            confirmLabel: 'Salir sin guardar',
        });
        if (!leave) {
            history.replaceState(history.state, '', lastHash);
            return;
        }
        releaseForm();
    }
    lastHash = window.location.hash;
    current = r;
    show(r);
}

const router = createRouter({ routes: ROUTES, onResolve: resolveRoute });

window.addEventListener('beforeunload', (event) => {
    if (hasUnsavedChanges()) { event.preventDefault(); event.returnValue = ''; }
});

function isActive() { return session?.state.status === 'active'; }

function renderChrome(area, path) {
    const items = area === 'admin' ? ADMIN_NAV : PUBLIC_NAV;
    const section = (p) => (p === '/admin' ? path === '/admin' : path === p || path.startsWith(`${p}/`));
    render(nav, html`${area === 'admin' ? html`<span class="nav-label">GESTIÓN</span>` : html`<span class="nav-label">PORTAL PÚBLICO</span>`}
        ${items.map(([p, label]) => html`<a href="#${p}" ${section(p) ? html`aria-current="page"` : ''}>${label}</a>`)}`);

    if (area === 'admin' && isActive()) {
        render(headerActions, html`
            <span class="user-name">Sesión: <strong>${session.state.profile?.nombre ?? session.state.user?.email}</strong></span>
            <a class="button secondary small" href="#/">Ver portal público</a>
            <button type="button" class="small" id="logoutButton">Cerrar sesión</button>`);
        document.getElementById('logoutButton').addEventListener('click', logout);
    } else {
        render(headerActions, html`
            ${portal.cartButton()}
            <a class="button access-button" href="${isActive() ? '#/admin' : '#/login'}">${isActive() ? 'Ir a la administración' : 'Acceso administración'}</a>`);
    }
    document.getElementById('brandSubtitle').textContent = area === 'admin' ? 'Área administrativa · Gestión de la Fundación' : 'Fundación · Rescate y adopción animal';
}

async function show({ route, params, query, path }) {
    const seq = ++renderSeq;
    // Semana 7 (WCAG 2.4.2): título de la pestaña según la vista.
    document.title = `${route?.title ?? 'Página no encontrada'} | ${SITE}`;
    if (!route) {
        renderChrome('public', path);
        render(main, html`<section class="view"><h2 tabindex="-1" data-page-title>Página no encontrada</h2><p>La dirección no corresponde a ninguna sección.</p><a class="button" href="#/">Ir al inicio</a></section>`);
        return;
    }
    if (route.area !== 'public' && !configured) {
        renderChrome('public', path);
        render(main, html`<section class="view"><h2 tabindex="-1" data-page-title>Área administrativa no disponible</h2><p>Esta instalación del prototipo no tiene configurada la conexión con la base de datos, por lo que el área administrativa no puede abrirse. El portal público sigue disponible.</p><p class="muted">Detalle técnico para la persona responsable: faltan las variables SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY del Worker (ver README).</p><a class="button" href="#/">Ir al portal público</a></section>`);
        return;
    }
    const status = session?.state.status;
    if (route.area === 'admin') {
        // Control de acceso en la interfaz. La protección real está en Supabase Auth y en las políticas RLS:
        // sin una sesión de usuaria activa, la base de datos no entrega ni modifica registros.
        if (status === 'unknown' || status === 'checking') { renderChrome('public', path); render(main, loadingState('Verificando la sesión…')); return; }
        if (status !== 'active') { router.navigate('/login', { volver: path }, { replace: true }); return; }
        if (!(await session.ensureActive())) return;
    }
    if (route.area === 'login' && status === 'active') { router.navigate(query.get('volver') || '/admin', {}, { replace: true }); return; }

    renderChrome(route.area === 'admin' ? 'admin' : 'public', path);
    const ctx = { params, query, path, session, navigate: router.navigate, isCurrent: () => seq === renderSeq };
    try {
        await route.view(main, ctx);
    } catch (err) {
        console.error('[Vista]', err);
        if (seq === renderSeq) render(main, html`<section class="view"><div class="alert alert-danger" role="alert">No fue posible mostrar esta sección.</div></section>`);
    }
    if (seq === renderSeq) (main.querySelector('[data-page-title]') ?? main).focus({ preventScroll: false });
}

async function logout() {
    try {
        await session.signOut();
        router.navigate('/login', {}, { replace: true });
    } catch {
        toast('No fue posible cerrar la sesión. Intenta nuevamente.', 'error');
    }
}

// Cambios de sesión (inicio, cierre, expiración o cuenta desactivada): se vuelve a evaluar la ruta actual.
// Solo se re-renderiza si cambia el estado o la usuaria: la renovación periódica del token no debe
// borrar lo que se está escribiendo en un formulario.
let lastAuth = '';
session?.subscribe((state) => {
    if (state.status === 'checking') return;
    const key = `${state.status}:${state.user?.id ?? ''}`;
    if (key === lastAuth) return;
    lastAuth = key;
    if (current) show(current);
});

window.addEventListener('portal:cart', () => { if (current?.route?.area !== 'admin') renderChrome('public', current?.path ?? '/'); });

initA11yPanel();
session?.start();
portal.init(router);
router.start();
