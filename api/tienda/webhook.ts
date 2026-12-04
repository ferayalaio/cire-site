/*
 * POST /api/tienda/webhook — aviso de Mercado Pago cuando cambia un pago.
 *
 * Mercado Pago lo manda aunque la clienta cierre la pestaña antes de volver
 * al sitio, por eso el aviso de venta al equipo sale de acá y no de la
 * pantalla de confirmación. Nunca se confía en el cuerpo del aviso: se vuelve
 * a consultar el pago en la API.
 *
 * Mercado Pago reintenta si no recibe 200/201, y puede mandar el mismo aviso
 * más de una vez: quien lo procese debe tolerar duplicados (el folio es la
 * clave).
 */
import { json } from '../_lib/http.js'
import { firmaValida, leerPago, tokenMercadoPago } from '../_lib/mercadopago.js'
import { avisarVenta } from '../_lib/tienda.js'

export async function POST(request: Request) {
  const url = new URL(request.url)
  let cuerpo: { type?: string; action?: string; data?: { id?: string | number } } = {}
  try {
    cuerpo = (await request.json()) as typeof cuerpo
  } catch {
    /* algunos avisos vienen solo con query string */
  }
  const tipo = cuerpo.type ?? url.searchParams.get('type') ?? url.searchParams.get('topic')
  const id = String(cuerpo.data?.id ?? url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? '')

  // Solo interesan los pagos; el resto (merchant_order, etc.) se confirma y se ignora.
  if (tipo !== 'payment' || !/^\d{1,20}$/.test(id)) return json({ ok: true })

  const firma = firmaValida(request, url.searchParams.get('data.id') ?? id)
  if (firma === false) {
    console.warn('[tienda] webhook con firma inválida', id)
    return json({ ok: false }, 401)
  }
  if (!tokenMercadoPago()) return json({ ok: true })

  try {
    const pago = await leerPago(id)
    console.log('[tienda] pago', pago.external_reference, pago.status, pago.status_detail, pago.transaction_amount)
    if (pago.status === 'approved') {
      await avisarVenta({
        folio: pago.external_reference,
        pago: pago.id,
        monto: pago.transaction_amount,
        cuotas: pago.installments,
        metodo: pago.payment_type_id,
        aprobado: pago.date_approved,
        ...pago.metadata,
      })
    }
    return json({ ok: true })
  } catch (e) {
    // 500 para que Mercado Pago reintente más tarde.
    console.error('[tienda] webhook', id, e)
    return json({ ok: false }, 500)
  }
}
