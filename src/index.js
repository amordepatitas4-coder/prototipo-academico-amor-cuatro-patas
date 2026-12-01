// Punto de entrada del Cloudflare Worker (capa de integración del servidor).
//
// Cloudflare Static Assets publica los archivos de public/ antes de invocar al Worker,
// por lo que este código solo atiende lo que no es un archivo estático:
//   · /js/config/env.js → configuración pública de Supabase, tomada de las variables del Worker;
//   · /test y /api/*    → integración con Webpay Plus (lógica de la semana 5, en src/webpay.js).
import { handleWebpay } from './webpay.js';

const SUPABASE_HOST = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;

/** Solo se aceptan claves públicas: la publicable (sb_publishable_…) o un JWT con rol anon. */
function isPublicKey(key) {
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
    const parts = String(key).split('.');
    if (parts.length !== 3) return false;
    try {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
        return payload.role === 'anon';
    } catch {
        return false;
    }
}

function supabaseConfig(env) {
    const url = String(env.SUPABASE_URL ?? '').replace(/\/+$/, '');
    const key = String(env.SUPABASE_PUBLISHABLE_KEY ?? '');
    // Si la configuración no es válida (o se intentó usar una clave secreta), el frontend
    // recibe valores vacíos y muestra «Sistema no configurado» en lugar de exponer la clave.
    const valid = SUPABASE_HOST.test(url) && isPublicKey(key);
    const body = `export const SUPABASE_URL = ${JSON.stringify(valid ? url : '')};\n`
        + `export const SUPABASE_KEY = ${JSON.stringify(valid ? key : '')};\n`;
    return new Response(body, {
        headers: {
            'Content-Type': 'text/javascript; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
        },
    });
}

export default {
    async fetch(request, env) {
        const { pathname } = new URL(request.url);
        if (pathname === '/js/config/env.js' && request.method === 'GET') return supabaseConfig(env);
        if (pathname === '/test' || pathname.startsWith('/api/')) return handleWebpay(request, env);
        return new Response('Recurso no encontrado', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    },
};
