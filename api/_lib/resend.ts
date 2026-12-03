/*
 * Resend (correo del bono y lista para campañas). Se llama a la API REST con
 * fetch, sin SDK: son cuatro llamadas y así no se suma una dependencia.
 *
 * Variables (Vercel, Production y Preview):
 *   RESEND_API_KEY      clave con permiso "full_access" (crea contactos).
 *   BONO_REMITENTE      "Cire Depilación <hola@ciredepilacion.com>".
 *   BONO_RESPONDER_A    a dónde llegan las respuestas (opcional).
 *   BONO_SECRETO        firma de los enlaces de baja.
 *   RESEND_SEGMENTO_ID  grupo "Bono web" en Resend (opcional).
 *
 * Contactos: la lista de Resend es global; cada registro guarda su código y
 * su vencimiento como propiedades (`bono_codigo`, `bono_vence`,
 * `bono_origen`), que hay que dar de alta una vez en Resend (ver README).
 */
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

const API = 'https://api.resend.com'

export class ErrorResend extends Error {
  constructor(
    public status: number,
    mensaje: string,
  ) {
    super(mensaje)
  }
}

async function llamar<T>(metodo: string, ruta: string, cuerpo?: unknown, extra: Record<string, string> = {}): Promise<T> {
  const clave = process.env.RESEND_API_KEY
  if (!clave) throw new ErrorResend(503, 'Falta RESEND_API_KEY')
  const res = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: {
      authorization: `Bearer ${clave}`,
      'content-type': 'application/json',
      // Resend rechaza (403) las peticiones sin User-Agent.
      'user-agent': 'cire-site/1.0',
      ...extra,
    },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
  const texto = await res.text()
  if (!res.ok) throw new ErrorResend(res.status, `${metodo} ${ruta} → ${res.status} ${texto.slice(0, 300)}`)
  return (texto ? JSON.parse(texto) : {}) as T
}

/* ------------------------------------------------------------- contactos */

export interface Contacto {
  id: string
  email: string
  first_name?: string | null
  unsubscribed: boolean
  properties?: Record<string, { value: unknown } | unknown>
}

/** Valor de una propiedad, venga como `{ value }` o plana. */
export function propiedad(c: Contacto, clave: string): string | undefined {
  const p = c.properties?.[clave]
  const v = p && typeof p === 'object' && 'value' in p ? (p as { value: unknown }).value : p
  return typeof v === 'string' && v !== '' ? v : undefined
}

export async function buscarContacto(correo: string): Promise<Contacto | null> {
  try {
    return await llamar<Contacto>('GET', `/contacts/${encodeURIComponent(correo)}`)
  } catch (e) {
    if (e instanceof ErrorResend && e.status === 404) return null
    throw e
  }
}

export async function crearContacto(datos: {
  email: string
  first_name: string
  properties: Record<string, string>
}): Promise<void> {
  const segmento = process.env.RESEND_SEGMENTO_ID
  await llamar('POST', '/contacts', {
    ...datos,
    unsubscribed: false,
    ...(segmento ? { segments: [{ id: segmento }] } : {}),
  })
}

export async function actualizarContacto(
  correo: string,
  datos: { first_name?: string; unsubscribed?: boolean; properties?: Record<string, string> },
): Promise<void> {
  await llamar('PATCH', `/contacts/${encodeURIComponent(correo)}`, datos)
  const segmento = process.env.RESEND_SEGMENTO_ID
  if (segmento && datos.unsubscribed === false) {
    // Si ya estaba en el grupo, Resend responde error: no importa.
    await llamar('POST', `/contacts/${encodeURIComponent(correo)}/segments/${segmento}`).catch(() => {})
  }
}

/* ---------------------------------------------------------------- envío */

export async function enviarCorreo(datos: {
  to: string
  subject: string
  html: string
  text: string
  urlBaja: string
  idempotencia: string
}): Promise<void> {
  const responder = process.env.BONO_RESPONDER_A
  await llamar(
    'POST',
    '/emails',
    {
      from: process.env.BONO_REMITENTE || 'Cire Depilación <hola@ciredepilacion.com>',
      to: datos.to,
      subject: datos.subject,
      html: datos.html,
      text: datos.text,
      ...(responder ? { reply_to: responder } : {}),
      // Baja en un clic desde Gmail y Apple Mail (RFC 8058).
      headers: {
        'List-Unsubscribe': `<${datos.urlBaja}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      tags: [{ name: 'tipo', value: 'bono' }],
    },
    // Un doble clic no manda dos correos.
    { 'idempotency-key': datos.idempotencia },
  )
}

/* ------------------------------------------------------- firma de bajas */

function secreto(): string {
  const s = process.env.BONO_SECRETO
  if (!s) throw new ErrorResend(503, 'Falta BONO_SECRETO')
  return s
}

export function firmarCorreo(correo: string): string {
  return createHmac('sha256', secreto()).update(`baja:${correo.toLowerCase()}`).digest('base64url')
}

export function firmaValida(correo: string, firma: string): boolean {
  const esperada = Buffer.from(firmarCorreo(correo))
  const recibida = Buffer.from(firma)
  return esperada.length === recibida.length && timingSafeEqual(esperada, recibida)
}

export function urlBaja(origen: string, correo: string): string {
  const q = new URLSearchParams({ c: correo, f: firmarCorreo(correo) })
  return `${origen}/api/bono/baja?${q.toString()}`
}

/* ---------------------------------------------------------------- código */

// Sin 0/O, 1/I/L: se dicta y se copia por WhatsApp sin confusiones.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function nuevoCodigo(prefijo: string, monto: number): string {
  let azar = ''
  for (let i = 0; i < 4; i++) azar += LETRAS[randomInt(LETRAS.length)]
  return `${prefijo}${monto}-${azar}`
}
