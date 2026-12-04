# Tienda en línea

Venta directa de paquetes de láser por zona con Mercado Pago (Checkout Pro). Promo de arranque: **compra una zona y te regalamos otra**.

## Cómo funciona

Funciona como una tienda de Shopify, hecha a mano:

1. **`/tienda`**: catálogo de zonas con filtros (Bikini, Rostro, Brazos y torso, Piernas). Primero van las que más se venden.
2. **`/tienda/<zona>`**: página de producto con precio, la mitad a elegir si aplica, "Agregar al carrito" y "Comprar ahora", y los detalles en acordeón.
3. **Carrito lateral**: se abre al agregar una zona (también desde **Comprar** en `/laser/zonas`, `/laser/bikini` y el inicio, y desde la bolsa del menú). Ahí se elige la zona de regalo.
4. **`/comprar`**: checkout sin menú ni pie. Va en dos columnas: datos, sucursal, regalo y forma de pago a la izquierda, y el resumen con miniaturas a la derecha. En celular el resumen se pliega arriba.
5. `POST /api/tienda/checkout` calcula el monto con `/tienda/catalogo.json` de ese mismo deploy, que genera el build a partir de los precios publicados. Luego genera el folio (`CIRE-XXXXXX`), crea la preferencia en Mercado Pago y manda a la clienta a pagar.
6. Mercado Pago la regresa a `/comprar/confirmacion`. Esa página consulta el estado real del pago en `/api/tienda/estado` y manda `Purchase` a Meta y GA4. Después pide a `/api/tienda/agenda` los datos de la compra y muestra **"Agendar mi primera cita"**, que abre `/agendar/<sucursal>` (cire-sistema) con nombre, celular, zonas y folio ya llenos. El enlace va firmado con `TIENDA_AGENDA_SECRET`, así que la cita se crea como 💰 pagada y no pide anticipo. Detalle en `docs/agenda-self-service.md` de cire-sistema. WhatsApp queda como respaldo.
7. Mercado Pago también avisa a `/api/tienda/webhook`. Cuando el pago queda aprobado, la venta se registra en los logs de Vercel con el prefijo `[venta]`.

Slugs de sucursal en la agenda: `polanco`, `valle`, `coapa`, `oriente`, `metepec` (Del Valle es `valle`, no `del-valle`).

## Encender y apagar

- `TIENDA.activa` en `src/data/tienda.ts` (editable desde el portal con la clave `tienda`). En `false`, los botones de compra no aparecen para nadie.
- **Vista previa del equipo:** abre cualquier página con `?tienda=1` y la tienda queda visible en ese navegador. Con `?tienda=0` se quita.
- Anticipo, MSI máximo, vigencia y zonas de regalo están en el mismo archivo.

## Conectar Mercado Pago

1. La dueña crea o usa la cuenta de Mercado Pago **del negocio**, la verifica (RFC, identificación y cuenta bancaria) y entra a [Tus integraciones](https://www.mercadopago.com.mx/developers/panel/app) → **Crear aplicación** → tipo *Pagos online* → *Checkout Pro*.
2. En la aplicación, copia las **credenciales de prueba**: el Access Token empieza con `TEST-` o `APP_USR-` según la cuenta de prueba.
3. En Vercel → Settings → Environment Variables:
   - `MP_ACCESS_TOKEN` = Access Token. En **Preview** van las de prueba y en **Production** las de producción.
4. `TIENDA_AGENDA_SECRET`: un valor largo al azar (`openssl rand -hex 32`), **el mismo** en Vercel y en Supabase (`supabase secrets set TIENDA_AGENDA_SECRET=…`, y luego desplegar `agenda-publica`).
5. En la aplicación de Mercado Pago → **Webhooks**: URL `https://ciredepilacion.com/api/tienda/webhook`, evento **Pagos**. Copia la *clave secreta* a `MP_WEBHOOK_SECRET` en Vercel.
6. Para probar, Mercado Pago da tarjetas de prueba y usuarios de prueba (comprador y vendedor) en el panel de la aplicación.

Sin `MP_ACCESS_TOKEN` todo funciona en **modo demostración**: no se cobra nada y la confirmación lo dice.

Los previews con Deployment Protection no reciben el webhook de Mercado Pago. Para probar el flujo completo hay que usar producción con credenciales de prueba, o activar *Protection Bypass for Automation*.

## Pendientes antes de activar

- [ ] La dueña confirma: anticipo ($500 provisional), zonas de regalo, vigencia (18 meses provisional) y si el regalo aplica también con anticipo.
- [ ] Un abogado o contador revisa `/terminos-y-condiciones` (borrador en `src/pages/Terminos.tsx`).
- [ ] Credenciales de Mercado Pago y prueba de punta a punta con una tarjeta de prueba.
- [ ] Aviso de venta al equipo por WhatsApp o correo (hoy solo queda en los logs de Vercel).
- [ ] Guardar las ventas en una tabla (Supabase `ventas_web`) para verlas en el sistema.
- [ ] `Purchase` por la API de Conversiones de Meta desde el webhook, con `event_id` = `compra_<folio>` para deduplicar contra el del navegador.
- [ ] Una compra real chica y su devolución, para probar el proceso completo.
