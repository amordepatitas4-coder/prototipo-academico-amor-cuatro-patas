// Datos temporales de demostración.
function load(key) { try { return JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { return []; } }
let cart = load('cart'), receipts = load('receipts');
function save() { sessionStorage.setItem('cart', JSON.stringify(cart)); sessionStorage.setItem('receipts', JSON.stringify(receipts)); }
function refresh() { document.getElementById('count').textContent=cart.length; document.getElementById('totalHome').textContent=money(receipts.reduce((s,x)=>s+x.total,0)); }
  
const money=n=>'$'+n.toLocaleString('es-CL');
  

function show(id){document.querySelectorAll('main>section').forEach(s=>s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.getAttribute('onclick') === `show('${id}')`));
  
document.querySelector('.cart-button').classList.toggle('active', id === 'carrito');
  if(id==='carrito')renderCart();
  if(id==='reportes')renderReport();
  if(id==='comprobantes')renderReceipts()}

function add(name,price){cart.push({name,price}); save();
  document.getElementById('count').textContent=cart.length;
  // Permite seguir explorando el catálogo después de agregar un aporte.
  }

function removeItem(i){cart.splice(i,1); save();
  document.getElementById('count').textContent=cart.length;
  renderCart()}

function renderCart(){document.getElementById('cartRows').innerHTML=cart.length?'<table><tr><th>Concepto</th><th>Monto</th><th>Acción</th></tr>'+cart.map((x,i)=>`<tr><td>${x.name}</td><td>${money(x.price)}</td><td><button onclick="removeItem(${i})">Quitar</button></td></tr>`).join('')+'</table>':'No hay aportes en el carrito.';
  document.getElementById('sum').textContent=money(cart.reduce((s,x)=>s+x.price,0))}

function checkout() {
  if (!cart.length) return alert('Agrega al menos un aporte.');
  const email=document.getElementById('email');
  if (!email.value || !email.checkValidity()) return alert('Ingresa un correo ficticio válido.');
  const total=cart.reduce((sum,item)=>sum+item.price,0);
  if(total>100000) return alert('El máximo de prueba es $100.000.');
  save();
  const form=document.createElement('form');
  form.method='POST'; form.action='/api/create';
  for(const [name,value] of Object.entries({amount:total,portal:'1'})) {
    const input=document.createElement('input'); input.type='hidden'; input.name=name; input.value=value; form.append(input);
  }
  document.body.append(form); form.submit();
}
// El servidor verifica la firma del resultado antes de mostrarlo.
async function receivePayment() {
  const params=new URLSearchParams(location.search);
  if(!params.has('receipt')) return;
  show('pago');
  const message=document.getElementById('payMessage');
  message.textContent='Verificando resultado…';
  try {
    const response=await fetch('/api/receipt?'+params.toString());
    if(!response.ok) throw new Error('Resultado no verificable');
    const r=await response.json();
    if(r.approved) {
      if(!receipts.some(x=>x.id===r.id)) {
        receipts.push({id:r.id,total:r.total,estado:'APROBADO TEST'});
        cart=[]; save(); refresh();
      }
      message.textContent=`Pago de prueba aprobado. Orden ${r.id} · ${money(r.total)} · Autorización ${r.authorization} · Código 0. Sin cargo real.`;
    } else { message.textContent='Pago no aprobado o cancelado. Tu carrito se conserva.'; }
    history.replaceState(null,'',location.pathname);
  } catch { message.textContent='No fue posible verificar el resultado. No se registra un aporte aprobado.'; }
}

function renderReceipts(){document.getElementById('receipts').innerHTML=receipts.length?'<table><tr><th>Referencia</th><th>Total</th><th>Estado</th></tr>'+receipts.map(x=>`<tr><td>${x.id}</td><td>${money(x.total)}</td><td>${x.estado}</td></tr>`).join('')+'</table>':'Aún no hay comprobantes de prueba.'}

function renderReport(){let v=document.getElementById('reportType').value,data={resumen:[['Indicador','Valor'],['Animales registrados','18'],['Adopciones en seguimiento','6'],['Atenciones registradas','12']],detalle:[['Código','Especie','Estado'],['A-001','Canino','En adopción'],['A-002','Felino','En hogar temporal'],['A-003','Canino','Adoptado']],excepcion:[['Código','Observación'],['A-002','Control sanitario pendiente'],['A-007','Documento de seguimiento pendiente']]};
  document.getElementById('reportBody').innerHTML='<table>'+data[v].map((r,i)=>'<tr>'+r.map(c=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')+'</tr>').join('')+'</table>'}

renderReport();
  

show("inicio"); refresh(); receivePayment();
  
