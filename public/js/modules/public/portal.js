// Área pública (semana 5): inicio, catálogo de aportes, carrito, pago con Webpay y comprobantes.
// Se conserva el comportamiento de la semana 5: carrito y comprobantes en sessionStorage, pago
// iniciado con POST /api/create y resultado verificado por el Worker en /api/receipt.
// Cambios de la semana 6: módulo ES sin manejadores en línea (compatible con la CSP), mensajes de
// validación junto al campo en lugar de alert() y sin indicadores internos de gestión en el portal.
import { html, render, announce } from '../../components/ui.js';
import { formatCLP, isValidEmail } from '../../core/format.js';

const MAX_TEST = 100000; // máximo por transacción definido en la integración de la semana 5

export const CATALOG = [
    { name: 'Apoyo alimentación', price: 5000, art: '🥣', text: 'Contribuye a la alimentación de animales rescatados.' },
    { name: 'Apoyo atención sanitaria', price: 10000, art: '✚', text: 'Apoya controles y tratamientos veterinarios.' },
    { name: 'Apoyo esterilización', price: 15000, art: '♡', text: 'Contribuye a jornadas de esterilización.' },
];

function load(key) { try { return JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { return []; } }
let cart = load('cart');
let receipts = load('receipts');
let pending = null; // resultado del pago recién recibido
let router = null;

function save() {
    try { sessionStorage.setItem('cart', JSON.stringify(cart)); sessionStorage.setItem('receipts', JSON.stringify(receipts)); } catch { /* sin almacenamiento */ }
    window.dispatchEvent(new Event('portal:cart'));
}

export const cartTotal = () => cart.reduce((s, x) => s + x.price, 0);

export function cartButton() {
    // Semana 7 (WCAG 2.5.3): el nombre accesible comienza con el texto visible («Carrito N»).
    return html`<a class="button cart-button" href="#/carrito">
        <svg aria-hidden="true" fill="none" height="23" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" width="23"><path d="M2 3h3l3 13h11l3-9H6"></path><circle cx="9" cy="21" r="1"></circle><circle cx="18" cy="21" r="1"></circle></svg>
        Carrito <span id="count">${cart.length}</span><span class="sr-only"> ${cart.length === 1 ? 'aporte' : 'aportes'}</span></a>`;
}

/** Al volver de Webpay, el Worker redirige a /?receipt=…&sig=…: se muestra el resultado del pago. */
export function init(r) {
    router = r;
    const params = new URLSearchParams(location.search);
    if (params.has('receipt')) {
        pending = params;
        history.replaceState(null, '', `${location.pathname}#/pago`);
    }
}

export function viewHome(main) {
    const total = receipts.reduce((s, x) => s + x.total, 0);
    render(main, html`<section class="view view-plain">
        <div class="hero">
            <div>
                <span class="eyebrow">RESCATAR · CUIDAR · ADOPTAR</span>
                <h2 tabindex="-1" data-page-title>Juntos podemos cambiar sus vidas.</h2>
                <p>Conoce nuestra labor y apoya el bienestar de los animales rescatados.</p>
                <a class="button hero-cta" href="#/aportes">Realizar un aporte →</a>
            </div>
            <div aria-hidden="true" class="hero-paw">🐾</div>
        </div>
        <div class="grid metrics">
            <div class="card"><span class="metric-icon" aria-hidden="true">$</span><h3>Tus aportes aprobados en pruebas</h3>
                <strong>${formatCLP(total)}</strong><small>Solo en esta sesión del navegador · sin cargos reales</small></div>
            <div class="card"><span class="metric-icon" aria-hidden="true">🐾</span><h3>¿Cómo ayudar?</h3>
                <p>Elige un aporte solidario, revisa tu carrito y completa el pago de prueba en Webpay.</p></div>
            <div class="card"><span class="metric-icon" aria-hidden="true">♡</span><h3>Gestión de la Fundación</h3>
                <p>Los indicadores y reportes internos están disponibles para el equipo en el área administrativa.</p></div>
        </div>
    </section>`);
}

export function viewCatalog(main) {
    render(main, html`<section class="view" id="catalogo">
        <h2 tabindex="-1" data-page-title>Catálogo de aportes solidarios</h2>
        <p>Montos referenciales para apoyar rescates, atención sanitaria y esterilizaciones. No se comercializan animales.</p>
        <div class="grid">${CATALOG.map((item, i) => html`
            <div class="card">
                <div aria-hidden="true" class="product-art">${item.art}</div>
                <h3>${item.name}</h3>
                <p class="price">${formatCLP(item.price)} CLP</p>
                <p>${item.text}</p>
                <button type="button" data-add="${i}">Agregar al carrito +</button>
            </div>`)}</div>
        <p class="result-count" role="status" id="addStatus"></p>
    </section>`);
    main.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => {
        const item = CATALOG[Number(b.dataset.add)];
        cart.push({ name: item.name, price: item.price });
        save();
        document.getElementById('addStatus').textContent = `${item.name} agregado. Aportes en el carrito: ${cart.length}.`;
    }));
}

export function viewCart(main) {
    const rows = cart.length
        ? html`<table><caption class="sr-only">Aportes seleccionados</caption><thead><tr><th scope="col">Concepto</th><th scope="col" class="num">Monto</th><th scope="col">Acción</th></tr></thead><tbody>
            ${cart.map((x, i) => html`<tr><td data-label="Concepto">${x.name}</td><td class="num" data-label="Monto">${formatCLP(x.price)}</td>
                <td><button type="button" class="secondary small" data-remove="${i}">Quitar<span class="sr-only"> ${x.name}</span></button></td></tr>`)}</tbody></table>`
        : html`<p>No hay aportes en el carrito.</p>`;
    render(main, html`<section class="view" id="carrito">
        <div class="section-heading"><div><span class="eyebrow">APORTES SOLIDARIOS</span><h2 tabindex="-1" data-page-title>Tu carrito</h2></div>
            <a class="button secondary" href="#/aportes">← Seguir explorando</a></div>
        <div class="checkout-grid">
            <div class="card"><h3>Aportes seleccionados</h3><div class="table-wrap cart-items">${rows}</div></div>
            <form class="card summary form" id="checkoutForm" novalidate>
                <h3>Resumen del aporte</h3>
                <div class="total-line">Total <strong id="sum">${formatCLP(cartTotal())}</strong></div>
                <div class="field">
                    <label for="email">Correo ficticio (demo, no se envía correo) <span class="required" aria-hidden="true">*</span></label>
                    <input id="email" name="email" type="email" placeholder="correo@ejemplo.cl" required autocomplete="email">
                </div>
                <button type="submit">Continuar a Webpay →</button>
                <p class="notice">Pago con Webpay – Ambiente de prueba. Usa únicamente las tarjetas de prueba indicadas para el prototipo. No se realizan cargos.</p>
            </form>
        </div>
    </section>`);
    main.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
        const index = Number(b.dataset.remove);
        const [removed] = cart.splice(index, 1);
        save();
        viewCart(main);
        // Semana 7 (WCAG 2.4.3): el foco pasa al siguiente «Quitar» (o al anterior); si el carrito
        // quedó vacío, al título. Se anuncia el resultado para quien usa lector de pantalla.
        const buttons = main.querySelectorAll('[data-remove]');
        (buttons[Math.min(index, buttons.length - 1)] ?? main.querySelector('[data-page-title]'))?.focus();
        announce(`${removed.name} quitado del carrito. ${cart.length ? `Quedan ${cart.length} ${cart.length === 1 ? 'aporte' : 'aportes'}. Total ${formatCLP(cartTotal())}.` : 'El carrito está vacío.'}`);
    }));
    document.getElementById('checkoutForm').addEventListener('submit', checkout);
}

function checkout(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.email;
    form.querySelectorAll('[data-field-error], [data-form-error]').forEach((e) => e.remove());
    email.classList.remove('is-invalid'); email.removeAttribute('aria-invalid');
    const total = cartTotal();
    let message = null;
    let onField = false;
    if (!cart.length) message = 'Agrega al menos un aporte.';
    else if (total > MAX_TEST) message = `El máximo de prueba es ${formatCLP(MAX_TEST)}.`;
    else if (!email.value.trim() || !isValidEmail(email.value.trim())) { message = 'Ingresa un correo ficticio válido.'; onField = true; }
    if (message) {
        const box = document.createElement('div');
        box.className = onField ? 'invalid-feedback' : 'alert alert-danger';
        box.setAttribute(onField ? 'data-field-error' : 'data-form-error', '');
        box.setAttribute('role', 'alert');
        box.textContent = message;
        if (onField) { email.classList.add('is-invalid'); email.setAttribute('aria-invalid', 'true'); email.after(box); email.focus(); } else form.prepend(box);
        return;
    }
    // Mismo contrato de la semana 5: el Worker valida el monto, firma la orden y crea la transacción.
    save();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Redirigiendo a Webpay…';
    const post = document.createElement('form');
    post.method = 'POST';
    post.action = '/api/create';
    for (const [name, value] of Object.entries({ amount: total, portal: '1' })) {
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = value;
        post.append(input);
    }
    document.body.append(post);
    post.submit();
}

export async function viewPayment(main) {
    render(main, html`<section class="view" id="pago">
        <h2 tabindex="-1" data-page-title>Resultado del pago de prueba</h2>
        <p id="payMessage" role="status">${pending ? 'Verificando resultado…' : 'No hay un pago reciente para mostrar.'}</p>
        <div class="actions"><a class="button" href="#/comprobantes">Ver comprobantes</a>
            <button type="button" id="printReceipt">Imprimir comprobante</button>
            <a class="button secondary" href="#/carrito">Volver al carrito</a></div>
    </section>`);
    document.getElementById('printReceipt').addEventListener('click', () => window.print());
    if (!pending) return;
    const params = pending;
    pending = null;
    const message = document.getElementById('payMessage');
    try {
        // El servidor verifica la firma del resultado antes de mostrarlo (sin cambios respecto de la semana 5).
        const response = await fetch(`/api/receipt?${params.toString()}`);
        if (!response.ok) throw new Error('Resultado no verificable');
        const r = await response.json();
        if (r.approved) {
            if (!receipts.some((x) => x.id === r.id)) {
                receipts.push({ id: r.id, total: r.total, estado: 'APROBADO TEST' });
                cart = [];
                save();
            }
            message.textContent = `Pago de prueba aprobado. Orden ${r.id} · ${formatCLP(r.total)} · Autorización ${r.authorization}. Sin cargo real.`;
        } else {
            message.textContent = 'Pago no aprobado o cancelado. Tu carrito se conserva.';
        }
    } catch {
        message.textContent = 'No fue posible verificar el resultado. No se registra un aporte aprobado.';
    }
}

export function viewReceipts(main) {
    render(main, html`<section class="view" id="comprobantes">
        <h2 tabindex="-1" data-page-title>Comprobantes de aportes</h2>
        <p>Pagos de prueba aprobados en esta sesión del navegador. No corresponden a dinero real.</p>
        <div class="table-wrap">${receipts.length
            ? html`<table><caption class="sr-only">Comprobantes de pagos de prueba</caption><thead><tr><th scope="col">Referencia</th><th scope="col" class="num">Total</th><th scope="col">Estado</th></tr></thead><tbody>
                ${receipts.map((x) => html`<tr><td>${x.id}</td><td class="num">${formatCLP(x.total)}</td><td>${x.estado === 'APROBADO TEST' ? 'Aprobado (prueba)' : x.estado}</td></tr>`)}</tbody></table>`
            : 'Aún no hay comprobantes de prueba.'}</div>
        <p><small>El resultado de Webpay se confirma en el servidor antes de emitir el comprobante. En un sistema en producción, esa confirmación permitiría registrar el aporte en la base de datos.</small></p>
    </section>`);
}
