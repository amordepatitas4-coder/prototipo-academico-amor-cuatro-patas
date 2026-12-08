// Inicio de sesión con Supabase Auth (sin registro público ni invitaciones).
// session.signIn verifica además que la usuaria exista y esté activa en public.usuario.
import { html, render } from '../../components/ui.js';
import { bindForm } from '../../core/forms.js';
import { isValidEmail } from '../../core/format.js';

const NOTICES = {
    signedOut: ['info', 'Cerraste sesión correctamente.'],
    expired: ['warning', 'Tu sesión expiró. Vuelve a iniciar sesión.'],
    inactive: ['danger', 'Tu cuenta no está habilitada para usar el sistema.'],
};

export function validateLogin({ email, password }) {
    const e = {};
    if (!email) e.email = 'Ingresa tu correo electrónico.';
    else if (!isValidEmail(email)) e.email = 'El correo electrónico no tiene un formato válido.';
    if (!password) e.password = 'Ingresa tu contraseña.';
    return e;
}

export function viewLogin(main, { session, query, navigate }) {
    const notice = NOTICES[session.state.notice];
    render(main, html`<section class="view login-wrap">
        <span class="eyebrow">ÁREA ADMINISTRATIVA</span>
        <h2 tabindex="-1" data-page-title>Iniciar sesión</h2>
        <p class="muted">Acceso exclusivo para el equipo de la Fundación. Los aportes solidarios no requieren cuenta.</p>
        ${notice ? html`<div class="alert alert-${notice[0]}" role="status">${notice[1]}</div>` : ''}
        <form id="loginForm" class="form" novalidate>
            <div class="field">
                <label for="f-email">Correo electrónico <span class="required" aria-hidden="true">*</span></label>
                <input id="f-email" name="email" type="email" autocomplete="username" required maxlength="254">
            </div>
            <div class="field mt">
                <label for="f-password">Contraseña <span class="required" aria-hidden="true">*</span></label>
                <div class="password-field input-group">
                    <input id="f-password" name="password" type="password" autocomplete="current-password" required>
                    <button type="button" class="secondary small" id="togglePassword" aria-controls="f-password"><span data-toggle-text>Mostrar</span><span class="sr-only"> contraseña</span></button>
                </div>
            </div>
            <div class="form-actions mt">
                <a class="button secondary" href="#/">Volver al portal</a>
                <button type="submit">Ingresar</button>
            </div>
        </form>
    </section>`);

    const form = document.getElementById('loginForm');
    const password = form.elements.password;
    const toggle = document.getElementById('togglePassword');
    toggle.addEventListener('click', () => {
        const visible = password.type === 'password';
        password.type = visible ? 'text' : 'password';
        // Semana 7: el nombre del botón describe la acción («Mostrar/Ocultar contraseña»), sin aria-pressed;
        // el foco se mantiene en el botón para no perder la posición.
        toggle.querySelector('[data-toggle-text]').textContent = visible ? 'Ocultar' : 'Mostrar';
    });

    bindForm(form, {
        collect: (fd) => ({ email: String(fd.get('email') ?? '').trim().toLowerCase(), password: String(fd.get('password') ?? '') }),
        validate: validateLogin,
        submit: ({ email, password: pass }) => session.signIn(email, pass),
        onSuccess: () => navigate(query.get('volver') || '/admin', {}, { replace: true }),
        onError: (err, message) => {
            password.value = '';
            const box = document.createElement('div');
            box.dataset.formError = '';
            box.innerHTML = '';
            const alert = document.createElement('div');
            alert.className = 'alert alert-danger';
            alert.setAttribute('role', 'alert');
            alert.textContent = message;
            box.append(alert);
            form.querySelector('[data-form-error]')?.remove();
            form.prepend(box);
            password.focus();
        },
        busyLabel: 'Verificando…',
        context: 'Inicio de sesión',
    });
}
