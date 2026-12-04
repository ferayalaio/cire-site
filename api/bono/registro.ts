/*
 * POST /api/bono/registro — el cuadrito del bono (components/BonoCorreo.tsx).
 *
 * Guarda a la persona en la lista de Resend con su código y le manda el
 * correo del bono. Un bono por correo: si vuelve a registrarse con un bono
 * vigente, se le reenvía el MISMO código; si ya venció, no se genera otro.
 */
import { BONO } from '../../src/data/bono.js'
import { correoBono, fechaLarga } from '../_lib/correo-bono.js'
import { error, json, leerJson } from '../_lib/http.js'
import {
  ErrorResend,
  actualizarContacto,
  buscarContacto,
  crearContacto,
  enviarCorreo,
  nuevoCodigo,
  propiedad,
  urlBaja,
} from '../_lib/resend.js'
import { avisarSistema } from '../_lib/sistema.js'

const SITIO = 'https://ciredepilacion.com'
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/* Freno por IP: 5 registros cada 10 minutos por instancia. */
const intentos = new Map<string, number[]>()
function frenado(ip: string): boolean {
  const ahora = Date.now()
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < 10 * 60_000)
  recientes.push(ahora)
  intentos.set(ip, recientes)
  return recientes.length > 5
}

/** Fecha (AAAA-MM-DD, hora de CDMX) en que vence un bono pedido hoy. */
function fechaVencimiento(): string {
  const vence = new Date(Date.now() + BONO.vigenciaDias * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(vence)
}

/** "2026-12-18" → "18 de diciembre de 2026" (al mediodía, para no brincar de día). */
function fechaTexto(iso: string): string {
  return fechaLarga(new Date(`${iso}T18:00:00Z`))
}

function hoyCdmx(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date())
}

export async function POST(request: Request) {
  // Un formulario de otro sitio no puede mandar JSON sin preflight.
  if (!request.headers.get('content-type')?.includes('application/json')) return error('Solicitud no válida.', 415)
  const cuerpo = await leerJson<Record<string, unknown>>(request, 5_000)
  if (!cuerpo) return error('Solicitud no válida.', 400)
  // Campo trampa: un bot lo llena, una persona no lo ve. Se responde "ok"
  // para no darle pistas.
  if (typeof cuerpo.empresa === 'string' && cuerpo.empresa.trim() !== '') return json({ ok: true })

  const nombre = typeof cuerpo.nombre === 'string' ? cuerpo.nombre.trim().replace(/\s+/g, ' ').slice(0, 80) : ''
  const correo = typeof cuerpo.correo === 'string' ? cuerpo.correo.trim().toLowerCase() : ''
  const origenPagina = typeof cuerpo.origen === 'string' ? cuerpo.origen.slice(0, 120) : ''
  if (!nombre) return error('Escribe tu nombre.', 422)
  if (!CORREO_VALIDO.test(correo) || correo.length > 120) return error('Revisa tu correo, parece que le falta algo.', 422)
  if (cuerpo.acepta !== true) return error('Marca la casilla para recibir tu bono.', 422)

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (frenado(ip)) return error('Demasiados intentos. Espera unos minutos y vuelve a intentar.', 429)

  // En producción los enlaces de baja apuntan al dominio; en una preview, a
  // la propia preview (ahí vive la función que se está probando).
  const origen = process.env.VERCEL_ENV === 'production' ? SITIO : new URL(request.url).origin

  try {
    const existente = await buscarContacto(correo)
    let codigo = existente ? propiedad(existente, 'bono_codigo') : undefined
    let vence = existente ? propiedad(existente, 'bono_vence') : undefined

    if (codigo && vence && vence < hoyCdmx()) {
      return error(
        `Ya habías pedido un bono con este correo y venció el ${fechaTexto(vence)}. Escríbenos por WhatsApp y te ayudamos.`,
        409,
      )
    }

    if (!codigo || !vence) {
      codigo = nuevoCodigo(BONO.prefijo, BONO.monto)
      vence = fechaVencimiento()
      const properties = { bono_codigo: codigo, bono_vence: vence, bono_origen: origenPagina || '/' }
      if (existente) {
        // Ya estaba en la lista (por ejemplo, desde la tienda) sin bono.
        await actualizarContacto(correo, { first_name: nombre, unsubscribed: false, properties })
      } else {
        await crearContacto({ email: correo, first_name: nombre, properties })
      }
    } else if (existente?.unsubscribed) {
      // Se había dado de baja y hoy volvió a aceptar promociones.
      await actualizarContacto(correo, { unsubscribed: false })
    }

    const baja = urlBaja(origen, correo)
    const { asunto, html, texto } = correoBono({ nombre, codigo, vence: fechaTexto(vence), urlBaja: baja })
    await enviarCorreo({
      to: correo,
      subject: asunto,
      html,
      text: texto,
      urlBaja: baja,
      idempotencia: `bono:${correo}:${codigo}:${hoyCdmx()}`,
    })

    await avisarSistema({ accion: 'registro', correo, nombre, codigo, vence, origen: origenPagina || '/' })
    console.log('[bono] registro', { codigo, origen: origenPagina, nuevo: !existente })
    return json({ ok: true })
  } catch (e) {
    console.error('[bono] registro', e)
    if (e instanceof ErrorResend && e.status === 429) {
      return error('Hoy recibimos muchos registros. Intenta de nuevo mañana o escríbenos por WhatsApp.', 503)
    }
    return error('No pudimos mandar tu bono. Intenta de nuevo en un momento.', 502)
  }
}
