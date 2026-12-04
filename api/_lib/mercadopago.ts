/*
 * Cliente mínimo de Mercado Pago (Checkout Pro), con fetch y sin SDK.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 * - MP_ACCESS_TOKEN: Access Token de la aplicación (TEST-… en pruebas,
 *   APP_USR-… en producción). Sin esta variable la tienda trabaja en modo
 *   demostración y no se cobra nada.
 * - MP_WEBHOOK_SECRET: "Clave secreta" de Webhooks en el panel de la
 *   aplicación. Con ella se verifica que el aviso viene de Mercado Pago.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

const API = 'https://api.mercadopago.com'

export function tokenMercadoPago(): string | null {
  return process.env.MP_ACCESS_TOKEN?.trim() || null
}

async function llamar<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const token = tokenMercadoPago()
  if (!token) throw new Error('Falta MP_ACCESS_TOKEN.')
  const r = await fetch(`${API}${ruta}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...init.headers },
  })
  if (!r.ok) {
    const texto = await r.text().catch(() => '')
    throw new Error(`Mercado Pago ${r.status} en ${ruta}: ${texto.slice(0, 500)}`)
  }
  return (await r.json()) as T
}

export interface PreferenciaEntrada {
  folio: string
  items: { id: string; title: string; unit_price: number; description?: string }[]
  payer: { name: string; email: string; phone: string }
  /** Máximo de cuotas; 1 = sin meses. */
  cuotas: number
  urlBase: string
  metadata: Record<string, unknown>
  /** Idempotencia: si la misma solicitud llega dos veces, MP no crea dos. */
  idempotencia: string
}

export async function crearPreferencia(e: PreferenciaEntrada): Promise<{ id: string; init_point: string }> {
  const regreso = `${e.urlBase}/comprar/confirmacion?folio=${encodeURIComponent(e.folio)}`
  return llamar('/checkout/preferences', {
    method: 'POST',
    headers: { 'x-idempotency-key': e.idempotencia },
    body: JSON.stringify({
      items: e.items.map((i) => ({ ...i, quantity: 1, currency_id: 'MXN', category_id: 'services' })),
      payer: {
        name: e.payer.name,
        email: e.payer.email,
        phone: { area_code: '52', number: e.payer.phone },
      },
      external_reference: e.folio,
      metadata: e.metadata,
      back_urls: { success: regreso, pending: regreso, failure: regreso },
      auto_return: 'approved',
      notification_url: `${e.urlBase}/api/tienda/webhook`,
      statement_descriptor: 'CIRE DEPILACION',
      payment_methods: { installments: e.cuotas, default_installments: 1 },
      // La preferencia vence en 24 h: evita que alguien pague mañana un precio de hoy.
      expires: true,
      date_of_expiration: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    }),
  })
}

export interface Pago {
  id: number
  status: 'approved' | 'pending' | 'in_process' | 'authorized' | 'rejected' | 'cancelled' | 'refunded' | 'charged_back'
  status_detail: string
  external_reference: string | null
  transaction_amount: number
  installments: number
  payment_type_id: string
  date_approved: string | null
  metadata: Record<string, unknown>
}

export function leerPago(id: string): Promise<Pago> {
  return llamar(`/v1/payments/${encodeURIComponent(id)}`)
}

/**
 * Verifica la firma `x-signature` de un webhook (ts=…,v1=…). El manifiesto es
 * `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` firmado con HMAC-SHA256.
 * Sin MP_WEBHOOK_SECRET configurado devuelve `null` (no se pudo verificar): el
 * webhook igual vuelve a consultar el pago en la API, que es la fuente real.
 */
export function firmaValida(request: Request, dataId: string): boolean | null {
  const secreto = process.env.MP_WEBHOOK_SECRET?.trim()
  if (!secreto) return null
  const firma = request.headers.get('x-signature') ?? ''
  const requestId = request.headers.get('x-request-id') ?? ''
  const partes = Object.fromEntries(firma.split(',').map((p) => p.trim().split('=') as [string, string]))
  if (!partes.ts || !partes.v1) return false
  const manifiesto = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${partes.ts};`
  const esperado = createHmac('sha256', secreto).update(manifiesto).digest('hex')
  const a = Buffer.from(esperado)
  const b = Buffer.from(partes.v1)
  return a.length === b.length && timingSafeEqual(a, b)
}
