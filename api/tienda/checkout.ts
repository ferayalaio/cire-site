/*
 * POST /api/tienda/checkout — arma el cobro de un pedido.
 *
 * Valida el carrito contra el catálogo publicado, genera el folio y crea la
 * preferencia de Mercado Pago. Responde `{ folio, url }` para mandar a la
 * clienta a pagar, o `{ folio, demo: true }` si todavía no hay MP_ACCESS_TOKEN.
 */
import { error, json, leerJson } from '../_lib/http.js'
import { crearPreferencia, tokenMercadoPago } from '../_lib/mercadopago.js'
import { firmarAgenda, leerCatalogo, nuevoFolio, pesos, slugAgenda, validar } from '../_lib/tienda.js'

export async function POST(request: Request) {
  // Un formulario de otro sitio no puede mandar JSON sin preflight.
  if (!request.headers.get('content-type')?.includes('application/json')) return error('Solicitud no válida.', 415)
  const cuerpo = await leerJson<Record<string, unknown>>(request, 20_000)
  if (!cuerpo) return error('Solicitud no válida.', 400)
  // Campo trampa: un bot lo llena, una persona no lo ve.
  if (typeof cuerpo.empresa === 'string' && cuerpo.empresa.trim() !== '') return error('Solicitud no válida.', 400)

  const origen = new URL(request.url).origin
  let catalogo
  try {
    catalogo = await leerCatalogo(origen)
  } catch (e) {
    console.error('[tienda] catálogo', e)
    return error('La tienda no está disponible en este momento. Escríbenos por WhatsApp.', 503)
  }

  const pedido = validar(cuerpo, catalogo)
  if (typeof pedido === 'string') return error(pedido, 422)
  const folio = nuevoFolio()

  if (!tokenMercadoPago()) {
    console.log('[tienda] demo', folio, JSON.stringify({ ...pedido, cliente: '(oculto)' }))
    /*
     * Modo de prueba (TIENDA_PRUEBAS=1, solo en previews de Vercel): sin cobrar,
     * la compra sale con el enlace a la agenda FIRMADO, para probar de punta a
     * punta la cita 💰 y los avisos al equipo. La forma de pago dice "Prueba
     * (sin cobro)" en el calendario y en los mensajes. Nunca en producción.
     */
    const sucursalAgenda = slugAgenda(pedido.sucursal.slug)
    if (process.env.TIENDA_PRUEBAS === '1' && process.env.VERCEL_ENV !== 'production' && sucursalAgenda) {
      const venta = {
        zonas: pedido.lineas.map((l) => `${l.nombre} (${pesos(l.precio)})`).join(', '),
        regalo: pedido.regalo?.nombre ?? '',
        total: pesos(pedido.cobrarHoy),
        pago: 'Prueba (sin cobro)',
      }
      const firma = firmarAgenda(folio, pedido.cliente.telefono, sucursalAgenda, venta)
      if (firma) {
        console.log('[tienda] prueba firmada', folio)
        return json({
          folio,
          demo: true,
          agenda: { sucursal: sucursalAgenda, nombre: pedido.cliente.nombre, telefono: pedido.cliente.telefono, ...venta, ...firma },
        })
      }
    }
    return json({ folio, demo: true })
  }

  const regalo = pedido.regalo ? ` + ${pedido.regalo.nombre} de regalo` : ''
  const items =
    pedido.modalidad === 'anticipo'
      ? [
          {
            id: 'anticipo',
            title: `Anticipo: ${pedido.lineas.map((l) => l.nombre).join(', ')}${regalo}`.slice(0, 250),
            description: `Paquete de ${pedido.total} MXN. Resto en sucursal ${pedido.sucursal.nombre}.`,
            unit_price: pedido.cobrarHoy,
          },
        ]
      : pedido.lineas.map((l, i) => ({
          id: l.slug,
          title: `Depilación láser ${l.nombre}, 8 sesiones${i === 0 ? regalo : ''}`.slice(0, 250),
          unit_price: l.precio,
        }))

  try {
    const pref = await crearPreferencia({
      folio,
      items,
      payer: { name: pedido.cliente.nombre, email: pedido.cliente.correo, phone: pedido.cliente.telefono },
      cuotas: pedido.modalidad === 'anticipo' ? 1 : Math.max(1, catalogo.msiMaximo),
      urlBase: origen,
      idempotencia: folio,
      metadata: {
        folio,
        sucursal: pedido.sucursal.slug,
        modalidad: pedido.modalidad,
        zonas: pedido.lineas.map((l) => l.nombre).join(', '),
        // Para el calendario y el aviso al equipo: cada zona con lo que costó.
        zonas_detalle: pedido.lineas.map((l) => `${l.nombre} (${pesos(l.precio)})`).join(', '),
        regalo: pedido.regalo?.nombre ?? '',
        total: pedido.total,
        restante: pedido.restante,
        cliente_nombre: pedido.cliente.nombre,
        cliente_telefono: pedido.cliente.telefono,
        cliente_correo: pedido.cliente.correo,
        acepta_promociones: cuerpo.promociones === true,
      },
    })
    console.log('[tienda] preferencia', folio, pref.id)
    return json({ folio, url: pref.init_point })
  } catch (e) {
    console.error('[tienda] preferencia', folio, e)
    return error('No pudimos conectar con Mercado Pago. Intenta de nuevo en un momento.', 502)
  }
}
