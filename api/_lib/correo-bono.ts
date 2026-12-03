/*
 * El correo del bono (lead magnet, dic/26): asunto, HTML y texto plano.
 *
 * HTML de correo, no de sitio: tablas y estilos en línea, porque Gmail,
 * Outlook y Apple Mail ignoran casi todo lo demás. Mismos colores que el
 * sitio (hueso, ciruela, rosa promo y el borde punteado magenta del cupón).
 * Jost no carga en la mayoría de los clientes de correo, así que los títulos
 * caen en Helvetica/Arial.
 */
import { BONO, mensajeBonoWhatsApp, montoBono } from '../../src/data/bono.js'

const SITIO = 'https://ciredepilacion.com'
const HUESO = '#fcfbf9'
const CIRUELA = '#4b1839'
const MAGENTA = '#7b2c6e'
const ROSA_PROMO = '#fdd1e2'
const TEXTO = '#404040'
const MUTED = '#6b6b6b'
const FUENTE = "'Helvetica Neue', Helvetica, Arial, sans-serif"

export interface DatosCorreoBono {
  nombre: string
  codigo: string
  /** Fecha de vencimiento ya escrita: "18 de diciembre de 2026". */
  vence: string
  /** Enlace firmado para darse de baja. */
  urlBaja: string
}

function escapar(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export function urlWhatsAppBono(codigo: string): string {
  const telefono = (process.env.VITE_WHATSAPP_PHONE ?? '').replace(/\D/g, '')
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensajeBonoWhatsApp(codigo))}`
}

/** "18 de diciembre de 2026", en hora de CDMX. */
export function fechaLarga(fecha: Date): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Mexico_City',
  }).format(fecha)
}

export function correoBono(d: DatosCorreoBono): { asunto: string; html: string; texto: string } {
  const monto = montoBono()
  const nombre = escapar(d.nombre.split(/\s+/)[0] ?? '')
  const wa = urlWhatsAppBono(d.codigo)
  const asunto = `${nombre ? `${d.nombre.split(/\s+/)[0]}, aquí` : 'Aquí'} está tu bono de ${monto}`

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapar(asunto)}</title>
</head>
<body style="margin:0;padding:0;background:${HUESO};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Tu código ${escapar(d.codigo)} vale ${BONO.vigenciaDias} días. Úsalo por WhatsApp.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${HUESO};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
    <tr><td align="center" style="padding-bottom:24px;">
      <a href="${SITIO}" style="text-decoration:none;"><img src="${SITIO}/correo/logo.png" width="72" height="72" alt="Cire Depilación" style="display:block;border:0;border-radius:36px;"></a>
    </td></tr>
    <tr><td style="background:#ffffff;border:1px solid rgba(75,24,57,0.12);border-radius:12px;padding:36px 32px;font-family:${FUENTE};color:${CIRUELA};">
      <h1 style="margin:0 0 12px;font-size:26px;line-height:1.2;font-weight:600;color:${CIRUELA};">${nombre ? `Hola, ${nombre}.` : 'Hola.'} Aquí está tu bono.</h1>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${TEXTO};">Tienes <strong style="color:${CIRUELA};">${monto} de descuento ${escapar(BONO.aplica)}</strong>. Escríbenos por WhatsApp con tu código y te ayudamos a elegir zona, sucursal y horario.</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" style="background:${ROSA_PROMO};border:2px dashed ${MAGENTA};border-radius:12px;padding:20px 16px;">
          <div style="font-size:13px;line-height:1.4;color:${MAGENTA};font-weight:600;">Tu código</div>
          <div style="margin-top:4px;font-size:28px;line-height:1.2;font-weight:700;letter-spacing:2px;color:${CIRUELA};">${escapar(d.codigo)}</div>
          <div style="margin-top:6px;font-size:14px;line-height:1.4;color:${CIRUELA};">Vale hasta el ${escapar(d.vence)}</div>
        </td></tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
        <tr><td align="center" bgcolor="${CIRUELA}" style="border-radius:8px;">
          <a href="${wa}" style="display:block;padding:15px 24px;font-family:${FUENTE};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">Usar mi bono por WhatsApp</a>
        </td></tr>
      </table>

      <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:${MUTED};">${escapar(BONO.condiciones)} Válido en nuestras 5 sucursales: Polanco, Del Valle, Coapa, Oriente y Metepec.</p>
    </td></tr>
    <tr><td style="padding:24px 8px 0;font-family:${FUENTE};font-size:12px;line-height:1.6;color:${MUTED};text-align:center;">
      Recibes este correo porque pediste tu bono en <a href="${SITIO}" style="color:${MUTED};">ciredepilacion.com</a>.<br>
      <a href="${d.urlBaja}" style="color:${MUTED};">Ya no quiero recibir promociones</a> · <a href="${SITIO}/aviso-de-privacidad" style="color:${MUTED};">Aviso de privacidad</a><br>
      Cire Depilación · Gutenberg 194, Anzures, Miguel Hidalgo, 11590 CDMX
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`

  const texto = [
    `${d.nombre.split(/\s+/)[0] ? `Hola, ${d.nombre.split(/\s+/)[0]}.` : 'Hola.'} Aquí está tu bono.`,
    '',
    `Tienes ${monto} de descuento ${BONO.aplica}.`,
    '',
    `Tu código: ${d.codigo}`,
    `Vale hasta el ${d.vence}`,
    '',
    `Úsalo por WhatsApp: ${wa}`,
    '',
    BONO.condiciones,
    '',
    `Ya no quiero recibir promociones: ${d.urlBaja}`,
    `Aviso de privacidad: ${SITIO}/aviso-de-privacidad`,
    'Cire Depilación · Gutenberg 194, Anzures, Miguel Hidalgo, 11590 CDMX',
  ].join('\n')

  return { asunto, html, texto }
}
