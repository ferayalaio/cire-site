/*
 * GET /api/tienda/agenda?folio=…&payment_id=… — datos para "Agendar mi
 * primera cita" después de pagar.
 *
 * Consulta el pago en Mercado Pago y, solo si está aprobado y el folio
 * coincide, devuelve los datos de la clienta (los que se guardaron en la
 * preferencia, no los del navegador) y la firma con la que la agenda crea la
 * cita como pagada. Ver firmarAgenda en api/_lib/tienda.ts.
 */
import { error, json } from '../_lib/http.js'
import { leerPago, tokenMercadoPago } from '../_lib/mercadopago.js'
import { firmarAgenda, formaDePago, pesos, slugAgenda } from '../_lib/tienda.js'

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams
  const folio = q.get('folio') ?? ''
  const pagoId = q.get('payment_id') ?? ''
  if (!/^CIRE-[A-Z0-9]{6}$/.test(folio) || !/^\d{1,20}$/.test(pagoId)) return error('Solicitud no válida.', 400)
  if (!tokenMercadoPago()) return error('Sin Mercado Pago.', 404)

  try {
    const pago = await leerPago(pagoId)
    if (pago.external_reference !== folio || pago.status !== 'approved') return error('Pago no confirmado.', 404)
    const m = pago.metadata as Record<string, string | number | boolean | undefined>
    const sucursal = slugAgenda(String(m.sucursal ?? ''))
    const telefono = String(m.cliente_telefono ?? '')
    if (!sucursal || !/^\d{10}$/.test(telefono)) return error('Pedido incompleto.', 422)
    const venta = {
      zonas: String(m.zonas_detalle ?? m.zonas ?? ''),
      regalo: String(m.regalo ?? ''),
      total: pesos(pago.transaction_amount),
      pago: formaDePago(pago.payment_type_id, pago.installments),
    }
    const firma = firmarAgenda(folio, telefono, sucursal, venta)
    if (!firma) console.warn('[tienda] falta TIENDA_AGENDA_SECRET: el enlace a la agenda va sin firma (pedirá anticipo)')
    return json({ sucursal, nombre: String(m.cliente_nombre ?? ''), telefono, ...venta, ...(firma ?? {}) })
  } catch (e) {
    console.error('[tienda] agenda', folio, e)
    return error('No se pudo confirmar el pago.', 502)
  }
}
