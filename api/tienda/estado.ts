/*
 * GET /api/tienda/estado?folio=…&payment_id=… — estado real de un pago.
 *
 * La pantalla de confirmación no confía en el `status` que Mercado Pago pone
 * en la URL de regreso (se puede editar a mano): pregunta acá, y acá se
 * consulta el pago en la API de Mercado Pago y se compara con el folio.
 */
import { error, json } from '../_lib/http.js'
import { leerPago, tokenMercadoPago } from '../_lib/mercadopago.js'

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams
  const folio = q.get('folio') ?? ''
  const pagoId = q.get('payment_id') ?? ''
  if (!/^CIRE-[A-Z0-9]{6}$/.test(folio) || !/^\d{1,20}$/.test(pagoId)) return error('Solicitud no válida.', 400)
  if (!tokenMercadoPago()) return json({ estado: 'desconocido' })

  try {
    const pago = await leerPago(pagoId)
    if (pago.external_reference !== folio) return json({ estado: 'desconocido' })
    const estado =
      pago.status === 'approved'
        ? 'aprobado'
        : pago.status === 'pending' || pago.status === 'in_process' || pago.status === 'authorized'
          ? 'pendiente'
          : 'rechazado'
    return json({ estado })
  } catch (e) {
    console.error('[tienda] estado', folio, e)
    return json({ estado: 'desconocido' })
  }
}
