// Prototipo académico: Webpay Plus, exclusivamente integración.
// Lógica conservada de la semana 5 (v0.5.0). Cambios de la semana 6:
//   · la URL de retorno se toma de la variable APP_ORIGIN (antes era una constante fija);
//   · los archivos del sitio ya no van incrustados: los publica Cloudflare Static Assets desde public/.
const HOST = 'https://webpay3gint.transbank.cl';
const BASE = '/rswebpaytransaction/api/webpay/v1.2/transactions';
const encoder = new TextEncoder();
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = (data, status=200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
function page(title, body, status=200) {
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>body{font:16px system-ui;background:#fff5f7;color:#30252a;margin:0}header{background:#780205;color:white;padding:24px}main{max-width:520px;margin:32px auto;padding:24px;background:white;border-radius:16px;box-shadow:0 4px 24px #78020515}label,input,button{display:block;margin:12px 0}input,button{font:inherit;padding:12px;border-radius:8px}button{background:#780205;color:white;border:0;cursor:pointer}a{color:#780205}small{color:#666}</style><header>Fundación Amor de Cuatro Patas · Webpay TEST</header><main><h1>${escape(title)}</h1>${body}<p><small>Demostración académica. Sin dinero real.</small></p></main></html>`, {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
// Origen público del Worker (https://…workers.dev), usado en la URL de retorno de Webpay.
function validOrigin(env) {
  try { const u = new URL(env.APP_ORIGIN); return u.protocol === 'https:' && u.origin === env.APP_ORIGIN; } catch { return false; }
}
function configured(env) {
  return env.TBK_API_URL === HOST && env.TBK_COMMERCE_CODE === '597055555532' && Boolean(env.TBK_API_KEY) && Boolean(env.ORDER_SIGNING_SECRET) && validOrigin(env);
}
// Firma los datos de la orden para comprobarlos al regresar de Webpay.
async function sign(value, env) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(env.ORDER_SIGNING_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
async function transbank(env, method, suffix='', body) {
  const response = await fetch(HOST+BASE+suffix,{method,headers:{'Tbk-Api-Key-Id':env.TBK_COMMERCE_CODE,'Tbk-Api-Key-Secret':env.TBK_API_KEY,'Content-Type':'application/json'},...(body ? {body:JSON.stringify(body)} : {})});
  if (!response.ok) throw new Error(`Transbank HTTP ${response.status}`);
  return response.json();
}
async function createTransaction(request, env) {
  const form = await request.formData();
  const amount = Number(form.get('amount'));
  if (!Number.isSafeInteger(amount) || amount<1 || amount>100000) return page('Monto inválido','<p>Ingresa entre $1 y $100.000.</p><a href="/">Volver</a>',400);
  const buy_order = 'DEMO-'+crypto.randomUUID().replaceAll('-','').slice(0,20);
  const session_id = crypto.randomUUID();
  const state = `${buy_order}.${session_id}.${amount}.${form.get('portal')==='1'?'portal':'test'}`;
  const callback = new URL('/api/return',env.APP_ORIGIN);
  callback.searchParams.set('state',state);
  callback.searchParams.set('sig',await sign(state,env));
  const result = await transbank(env,'POST','',{buy_order,session_id,amount,return_url:callback.href});
  const destination = new URL(result.url);
  if (destination.origin !== HOST || !result.token) throw new Error('Respuesta de inicio inesperada');
  return page('Continuar a Webpay',`<p>Orden: ${escape(buy_order)}</p><p>Monto: $${amount.toLocaleString('es-CL')}</p><form method="post" action="${escape(destination.href)}"><input type="hidden" name="token_ws" value="${escape(result.token)}"><button>Ir al formulario de prueba</button></form>`);
}
async function handleReturn(request,env) {
  const url = new URL(request.url);
  const params = new URLSearchParams(url.search);
  if (request.method==='POST') for (const [key,value] of await request.formData()) if (typeof value==='string') params.set(key,value);
  const token = params.get('token_ws');
  const state = url.searchParams.get('state') || '';
  const sig = url.searchParams.get('sig') || '';
  if (!state || sig !== await sign(state,env)) return page('Retorno no verificable','<p>No se pudo validar la orden original. No se emitirá comprobante aprobado.</p><a href="/">Volver</a>',400);
  const [order,session,amount,mode] = state.split('.');
  if (!token || params.has('TBK_TOKEN')) return mode==='portal' ? await redirectReceipt({approved:false,id:order,total:Number(amount)},env) : page('Pago no completado','<p>Operación cancelada o interrumpida.</p><a href="/test">Volver</a>');
  const result = await transbank(env,'PUT','/'+encodeURIComponent(token));
  const matches = result.buy_order===order && result.session_id===session && Number(result.amount)===Number(amount);
  const approved = matches && result.response_code===0 && result.status==='AUTHORIZED';
  if(mode==='portal') return await redirectReceipt({approved,id:order,total:Number(amount),authorization:approved?String(result.authorization_code):''},env);
  return page(approved?'Pago de prueba aprobado':'Pago no aprobado o no verificable',`<p>Orden: ${escape(result.buy_order)}</p><p>Monto: $${escape(Number(result.amount).toLocaleString('es-CL'))}</p><p>Estado: ${escape(result.status)}</p><p>Código de respuesta: ${escape(result.response_code)}</p>${approved?`<p>Autorización: ${escape(result.authorization_code)}</p>`:''}<a href="/">Nueva prueba</a>`);
}
/** Atiende /test y /api/* (rutas de la semana 5). Las demás rutas las resuelve src/index.js. */
export async function handleWebpay(request,env) {
  {
    const {pathname} = new URL(request.url);
    if (pathname==='/api/health' && request.method==='GET') return json({configured:configured(env),environment:'integration'},configured(env)?200:503);
    if (pathname==='/test' && request.method==='GET') return page('Prueba de transacción','<form method="post" action="/api/create"><label for="amount">Monto del aporte (CLP)</label><input id="amount" name="amount" type="number" min="1" max="100000" step="1" value="5000" required><button>Crear transacción</button></form>');
    if (!configured(env)) return page('Configuración incompleta','<p>Revisa las variables de integración.</p>',503);
    try {
      if(pathname==='/api/receipt' && request.method==='GET') { const q=new URL(request.url).searchParams; const receipt=q.get('receipt')||''; if(!receipt || q.get('sig')!==await sign(receipt,env)) return json({error:'Firma inválida'},400); return json(JSON.parse(receipt)); }
      if (pathname==='/api/create' && request.method==='POST') return await createTransaction(request,env);
      if (pathname==='/api/return' && ['GET','POST'].includes(request.method)) return await handleReturn(request,env);
      return json({error:'Ruta no encontrada'},404);
    } catch(error) {
      console.error(error.message);
      return page('No se pudo completar la operación',`<p>${escape(error.message)}</p><p>No se confirma ningún pago.</p><a href="/">Volver</a>`,502);
    }
  }
}

// Resultado firmado: no se confía en un estado aprobado enviado por el navegador.
async function redirectReceipt(data,env) {
  const receipt=JSON.stringify(data);
  const url=new URL('/',env.APP_ORIGIN);
  url.searchParams.set('receipt',receipt);
  url.searchParams.set('sig',await sign(receipt,env));
  return Response.redirect(url.href,303);
}

