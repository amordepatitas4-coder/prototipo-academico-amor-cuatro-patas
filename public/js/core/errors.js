// Adaptado del sistema original: frontend/js/core/errors.js.
// Cambios: se quitaron los mensajes de Google Drive y de Edge Functions (fuera del alcance académico).
//
// Traduce los errores de Supabase (Auth, PostgREST y PostgreSQL) a mensajes comprensibles.
// Los mensajes de las restricciones UNIQUE y CHECK permiten mostrar al usuario qué regla
// de la base de datos impidió la operación (control interno en el almacenamiento).

export const MESSAGES = {
    network: 'No fue posible conectar con el servicio. Revisa tu conexión e intenta nuevamente.',
    generic: 'Ocurrió un error inesperado. Intenta nuevamente.',
    session: 'Tu sesión expiró o no es válida. Vuelve a iniciar sesión.',
    permission: 'No tienes permiso para realizar esta operación. Si el problema persiste, vuelve a iniciar sesión.',
    invalidCredentials: 'Correo o contraseña incorrectos.',
    rateLimit: 'Demasiados intentos en poco tiempo. Espera unos minutos e intenta nuevamente.',
    inactive: 'Tu cuenta no está habilitada para usar el sistema. Comunícate con la administración de la Fundación.',
};

export class AppError extends Error {
    constructor(message, { code = 'app', cause = null } = {}) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.cause = cause;
    }
}

const UNIQUE_MESSAGES = {
    uq_animal_microchip: 'Ya existe un animal registrado con ese microchip.',
    uq_adoptante_rut: 'Ya existe un adoptante registrado con ese RUT.',
    uq_animal_gasto: 'El gasto ya tiene una asignación para ese animal.',
    uq_adopcion_animal_activa: 'El animal ya tiene una adopción activa.',
    uq_permanencia_animal_activa: 'El animal ya tiene un hogar temporal activo.',
};

const CHECK_MESSAGES = {
    chk_animal_microchip: 'El microchip debe tener exactamente 15 dígitos.',
    chk_animal_fechas: 'La fecha de nacimiento no puede ser posterior a la fecha de rescate.',
    chk_animal_sexo: 'El sexo seleccionado no es válido.',
    chk_animal_tamano: 'El tamaño seleccionado no es válido.',
    chk_adoptante_edad: 'La edad del adoptante debe estar entre 18 y 110 años.',
    chk_adopcion_fechas: 'La fecha de término no puede ser anterior a la fecha de adopción.',
    chk_atencion_proximo_control: 'El próximo control no puede ser anterior a la fecha de la atención.',
    chk_gasto_monto: 'El monto del gasto debe ser mayor que cero.',
    chk_animal_gasto_monto: 'El monto asignado debe ser mayor que cero.',
};

function findConstraint(err, catalog) {
    const text = `${err?.message ?? ''} ${err?.details ?? ''}`;
    return Object.keys(catalog).find((name) => text.includes(name));
}

function isNetworkError(err) {
    const name = err?.name ?? '';
    const msg = String(err?.message ?? '');
    return name === 'AuthRetryableFetchError'
        || (name === 'TypeError' && /fetch|network|load failed/i.test(msg))
        || /Failed to fetch|NetworkError|Load failed/i.test(msg);
}

function describeAuthError(err) {
    const code = err?.code ?? '';
    if (code === 'invalid_credentials' || /invalid login credentials/i.test(err?.message ?? '')) return MESSAGES.invalidCredentials;
    if (err?.status === 429 || code === 'over_request_rate_limit') return MESSAGES.rateLimit;
    if (code === 'email_address_invalid') return 'El correo electrónico no tiene un formato válido.';
    if (code === 'user_banned') return MESSAGES.inactive;
    if (code === 'email_not_confirmed') return 'El correo de la cuenta aún no ha sido confirmado.';
    if (code === 'session_not_found' || code === 'refresh_token_not_found' || err?.status === 401) return MESSAGES.session;
    return 'No fue posible completar la autenticación. Intenta nuevamente.';
}

function describePostgrestError(err) {
    switch (err.code) {
        case 'P0001': return err.message || MESSAGES.generic;          // RAISE EXCEPTION de las funciones PostgreSQL
        case '23505': return UNIQUE_MESSAGES[findConstraint(err, UNIQUE_MESSAGES)] ?? 'Ya existe un registro con esos datos.';
        case '23514': return CHECK_MESSAGES[findConstraint(err, CHECK_MESSAGES)] ?? 'Algún dato no cumple las reglas del sistema.';
        case '23503': return 'El registro relacionado no existe o tiene información asociada que impide la operación.';
        case '23502': return 'Falta completar un dato obligatorio.';
        case '22P02': case '22007': case '22008': case '22003': case '22001':
            return 'Algún dato tiene un formato o largo no válido.';
        case '42501': return MESSAGES.permission;                       // permiso denegado o política RLS
        case 'PGRST301': case 'PGRST302': return MESSAGES.session;
        case 'PGRST116': return 'No se encontró el registro solicitado.';
        default: return null;
    }
}

export async function describeError(err) {
    if (!err) return MESSAGES.generic;
    if (err instanceof AppError) return err.message;
    if (isNetworkError(err)) return MESSAGES.network;
    if (err.__isAuthError || String(err.name ?? '').startsWith('Auth')) return describeAuthError(err);
    if (typeof err.code === 'string') {
        const message = describePostgrestError(err);
        if (message) return message;
    }
    return MESSAGES.generic;
}

/** Registra el error técnico en la consola y devuelve el mensaje para la interfaz. */
export async function reportError(err, context = 'Operación') {
    console.error(`[${context}]`, err);
    return describeError(err);
}
