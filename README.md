# Prototipo académico · Fundación Amor de Cuatro Patas

Prototipo desarrollado para la asignatura **Taller de Diseño de Sistemas (ISI601)**. Toma como caso de estudio a la Fundación Amor de Cuatro Patas y permite validar el diseño de interfaces, salidas del sistema y la integración de un medio de pago en un entorno de pruebas.

> Uso exclusivamente académico. Todos los datos son ficticios y los pagos se realizan en el ambiente de integración de Transbank, sin cargos reales.

## Alcance de la semana 5

- **Portal público:** página de inicio con indicadores de demostración y catálogo de aportes solidarios (alimentación, atención sanitaria y esterilización).
- **Carrito de aportes:** agregar y quitar aportes, total y validación del correo de contacto ficticio.
- **Pago con Webpay Plus** en ambiente de integración, con un máximo de $100.000 por transacción.
- **Comprobantes:** resultado del pago verificado por el servidor y listado de comprobantes de la sesión.
- **Reportes internos de demostración:** resumen de gestión, detalle de animales y pendientes o excepciones, con opción de imprimir o guardar en PDF.

El carrito y los comprobantes se guardan en `sessionStorage` del navegador. El prototipo no tiene base de datos.

## Tecnologías

- HTML5, CSS3 y JavaScript sin frameworks.
- Cloudflare Workers: sirve el sitio y actúa como servidor para Webpay.
- Webpay Plus de Transbank, API REST v1.2, ambiente de integración.
- Web Crypto API (HMAC SHA-256) para firmar y verificar los datos de cada orden.

## Estructura de archivos

```
prototipo_semana5/
├── index.html    Estructura del portal y del área de gestión de demostración
├── styles.css    Estilos e identidad visual
├── script.js     Navegación, carrito, comprobantes y reportes
├── worker.js     Cloudflare Worker: sitio, API e integración con Webpay Plus
└── README.md
```

`worker.js` incluye una copia de `index.html`, `styles.css` y `script.js` en la constante `ASSETS`, que es lo que publica el Worker. Si se modifica alguno de esos archivos, también hay que actualizar su copia en `ASSETS` antes de desplegar.

### Rutas del Worker

| Ruta | Método | Función |
|---|---|---|
| `/`, `/styles.css`, `/script.js` | GET | Archivos del sitio |
| `/test` | GET | Formulario de prueba con monto libre |
| `/api/health` | GET | Indica si la configuración de integración está completa |
| `/api/create` | POST | Crea la transacción en Webpay y redirige al formulario de pago |
| `/api/return` | GET, POST | Recibe el retorno de Webpay, confirma la transacción y verifica la orden |
| `/api/receipt` | GET | Entrega el comprobante solo si su firma es válida |

## Configuración y despliegue en Cloudflare

1. Crear un Worker en Cloudflare y publicar el contenido de `worker.js`.
2. Configurar en **Settings → Variables and Secrets**:

   | Variable | Tipo | Valor |
   |---|---|---|
   | `TBK_API_URL` | Texto | `https://webpay3gint.transbank.cl` |
   | `TBK_COMMERCE_CODE` | Texto | `597055555532` (comercio de integración de Webpay Plus) |
   | `TBK_API_KEY` | Secreto | Llave secreta de integración publicada por Transbank |
   | `ORDER_SIGNING_SECRET` | Secreto | Cadena aleatoria y larga, usada solo para firmar órdenes |

3. Si el Worker se publica en otra dirección, actualizar la constante `ORIGIN` de `worker.js`, que define la URL de retorno desde Webpay.
4. Verificar en `/api/health` que la respuesta sea `{"configured":true,"environment":"integration"}`.

Los secretos se configuran solo en Cloudflare y nunca se guardan en el repositorio. Para pruebas locales con Wrangler se pueden definir en un archivo `.dev.vars`, que está excluido por `.gitignore`.

## Integración con Webpay Plus (ambiente de pruebas)

1. El carrito envía el total a `/api/create`. El Worker valida que sea un entero entre $1 y $100.000.
2. El Worker genera la orden y la sesión, firma esos datos con HMAC y crea la transacción en Webpay. La URL de retorno incluye la firma.
3. El usuario completa el pago en el formulario de Webpay con las tarjetas de prueba de la [documentación de Transbank](https://www.transbankdevelopers.cl/documentacion/como_empezar#tarjetas-de-prueba).
4. Al volver, el Worker verifica la firma, confirma la transacción con Transbank y comprueba que coincidan la orden, la sesión y el monto. Solo así el pago se considera aprobado.
5. El resultado vuelve al portal como un comprobante firmado. El navegador lo valida en `/api/receipt` antes de mostrarlo.

El ambiente de integración no procesa dinero real. Para pasar a producción se necesitan credenciales propias de comercio y registrar los aportes en una base de datos en el servidor.
