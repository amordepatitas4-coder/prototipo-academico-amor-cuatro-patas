// Servidor local de desarrollo (sin dependencias). Emula Cloudflare Static Assets:
//   · sirve los archivos de public/ con los encabezados de public/_headers;
//   · entrega las demás rutas al Worker real (src/index.js) con las variables de
//     wrangler.toml [vars] y, si existe, de .dev.vars (secretos locales, ignorado por Git).
// Uso: node tools/dev-server.mjs [puerto]   (por defecto 8787)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import worker from '../src/index.js';

const ROOT = resolve(import.meta.dirname, '..');
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.argv[2] ?? 8787);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

function readVars() {
    const env = {};
    const toml = readFileSync(join(ROOT, 'wrangler.toml'), 'utf8');
    const section = toml.split(/^\[vars\]\s*$/m)[1]?.split(/^\[/m)[0] ?? '';
    section.split('\n').forEach((line) => { const m = /^\s*([A-Z_]+)\s*=\s*"([^"]*)"/.exec(line); if (m) env[m[1]] = m[2]; });
    const dev = join(ROOT, '.dev.vars');
    if (existsSync(dev)) readFileSync(dev, 'utf8').split('\n').forEach((line) => { const m = /^\s*([A-Z_]+)\s*=\s*"?([^"\r]*)"?\s*$/.exec(line); if (m) env[m[1]] = m[2]; });
    env.APP_ORIGIN = `http://localhost:${PORT}`; // en local la URL de retorno apunta al propio servidor
    return env;
}

function readHeaders() {
    const rules = [];
    let current = null;
    readFileSync(join(PUBLIC, '_headers'), 'utf8').split('\n').forEach((line) => {
        if (!line.trim()) return;
        if (!/^\s/.test(line)) { current = { pattern: line.trim(), headers: {} }; rules.push(current); return; }
        const i = line.indexOf(':');
        current.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
    return (path) => Object.assign({}, ...rules.filter((r) => (r.pattern.endsWith('*') ? path.startsWith(r.pattern.slice(0, -1)) : path === r.pattern)).map((r) => r.headers));
}

const env = readVars();
const headersFor = readHeaders();

createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = normalize(join(PUBLIC, path));
    if (file.startsWith(PUBLIC) && !path.endsWith('/_headers')) {
        try {
            if ((await stat(file)).isFile()) {
                res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', ...headersFor(url.pathname) });
                res.end(await readFile(file));
                return;
            }
        } catch { /* no es un archivo estático: lo atiende el Worker */ }
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const response = await worker.fetch(request, env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () => console.log(`Prototipo en http://localhost:${PORT}`));
