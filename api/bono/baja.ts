/*
 * /api/bono/baja — "Ya no quiero recibir promociones".
 *
 * GET muestra una página con un botón de confirmar, y POST da la baja. No
 * se da de baja en el GET a propósito: los filtros antispam de muchas
 * empresas abren todos los enlaces de un correo para revisarlos, y darían de
 * baja a gente que nunca lo pidió. El POST directo es el "un clic" de Gmail
 * y Apple Mail (encabezado List-Unsubscribe-Post).
 *
 * La baja es de las promociones (`unsubscribed` en Resend); el contacto y su
 * código se conservan para validar un bono vigente.
 */
import { actualizarContacto, firmaValida } from '../_lib/resend.js'
import { avisarSistema } from '../_lib/sistema.js'

function pagina(titulo: string, cuerpo: string, status = 200): Response {
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${titulo} · Cire Depilación</title>
<style>
  body{margin:0;background:#fcfbf9;color:#4b1839;font-family:'Hanken Grotesk','Helvetica Neue',Arial,sans-serif;}
  main{max-width:440px;margin:0 auto;padding:64px 24px;}
  img{display:block;width:64px;height:64px;border-radius:32px;margin-bottom:28px;}
  h1{font-size:28px;line-height:1.2;font-weight:600;margin:0 0 12px;}
  p{font-size:17px;line-height:1.6;color:#404040;margin:0 0 24px;}
  button,a.btn{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 24px;border:0;border-radius:8px;background:#4b1839;color:#fff;font:600 15px/1 inherit;font-family:inherit;text-decoration:none;cursor:pointer;}
  button:hover,a.btn:hover{background:#6b2450;}
</style></head>
<body><main><img src="/correo/logo.png" alt="Cire Depilación">${cuerpo.replace('{titulo}', titulo)}</main></body></html>`
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' },
  })
}

function leer(url: URL): { correo: string; firma: string } | null {
  const correo = (url.searchParams.get('c') ?? '').toLowerCase()
  const firma = url.searchParams.get('f') ?? ''
  try {
    return correo && firma && firmaValida(correo, firma) ? { correo, firma } : null
  } catch {
    return null
  }
}

// Función y no constante: el cuerpo de una Response solo se puede leer una vez.
const enlaceInvalido = () =>
  pagina(
  'Enlace no válido',
  '<h1>{titulo}</h1><p>Este enlace no funciona o está incompleto. Si quieres dejar de recibir promociones, escríbenos por WhatsApp y lo hacemos por ti.</p><a class="btn" href="https://ciredepilacion.com">Ir a ciredepilacion.com</a>',
  400,
)

export function GET(request: Request) {
  const url = new URL(request.url)
  const datos = leer(url)
  if (!datos) return enlaceInvalido()
  const accion = `/api/bono/baja?${new URLSearchParams({ c: datos.correo, f: datos.firma }).toString()}`
  return pagina(
    'Dejar de recibir promociones',
    `<h1>{titulo}</h1><p>¿Quieres dejar de recibir promociones en <strong>${datos.correo.replace(/[<>&"]/g, '')}</strong>? Si tienes un bono vigente, lo puedes seguir usando.</p>
<form method="post" action="${accion}"><button type="submit">Sí, darme de baja</button></form>`,
  )
}

export async function POST(request: Request) {
  const datos = leer(new URL(request.url))
  if (!datos) return enlaceInvalido()
  try {
    await actualizarContacto(datos.correo, { unsubscribed: true })
  } catch (e) {
    console.error('[bono] baja', e)
    return pagina(
      'Algo salió mal',
      '<h1>{titulo}</h1><p>No pudimos darte de baja en este momento. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.</p>',
      502,
    )
  }
  await avisarSistema({ accion: 'baja', correo: datos.correo })
  console.log('[bono] baja')
  return pagina(
    'Listo',
    '<h1>{titulo}</h1><p>Ya no recibirás promociones por correo. Si cambias de opinión, puedes volver a registrarte en el sitio.</p><a class="btn" href="https://ciredepilacion.com">Ir a ciredepilacion.com</a>',
  )
}
