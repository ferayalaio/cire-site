import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeading } from '../components/PageShell'
import { formatPrecio } from '../data/precios'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackPurchase } from '../lib/analytics'
import { CATALOGO, carrito, leerUltimaCompra, nombreSucursalTienda } from '../lib/tienda'
import type { UltimaCompra } from '../lib/tienda'
import { buildCompraWhatsAppUrl } from '../lib/whatsapp'

/*
 * /comprar/confirmacion (dic/26). Mercado Pago regresa acá con
 * `?folio=…&payment_id=…&status=…`. El estado que se muestra NO es el de la
 * URL (se puede editar a mano): se pregunta a la API, que lo consulta en
 * Mercado Pago. El aviso al equipo lo manda el webhook, no esta página, así
 * que llega aunque la clienta cierre la pestaña antes de volver.
 */

type Estado = 'cargando' | 'aprobado' | 'pendiente' | 'rechazado' | 'desconocido'

const $ = (n: number) => formatPrecio(n) ?? ''
const CLAVE_MEDIDAS = 'cire_compras_medidas'

/** Purchase una sola vez por folio, aunque recargue la página. */
function medirUnaVez(compra: UltimaCompra) {
  try {
    const medidas = JSON.parse(localStorage.getItem(CLAVE_MEDIDAS) ?? '[]') as string[]
    if (medidas.includes(compra.folio)) return
    localStorage.setItem(CLAVE_MEDIDAS, JSON.stringify([...medidas.slice(-20), compra.folio]))
  } catch {
    /* sin almacenamiento: se mide igual; Meta deduplica por eventID */
  }
  trackPurchase(compra.folio, {
    items: compra.pedido.lineas.map((l) => ({ sku: l.slug, nombre: l.nombre, precio: l.precio })),
    valor: compra.pedido.cobrarHoy,
    sucursal: compra.sucursal,
    modalidad: compra.modalidad,
  })
}

export function CompraConfirmada() {
  useDocumentMeta({ title: 'Tu compra', description: 'Confirmación de tu compra en línea.', noindex: true })
  const [params] = useSearchParams()
  const folio = params.get('folio') ?? params.get('external_reference')
  const pagoId = params.get('payment_id') ?? params.get('collection_id')
  const demo = params.get('demo') === '1'
  const [compra] = useState(() => leerUltimaCompra(folio))
  const [estado, setEstado] = useState<Estado>(demo ? 'aprobado' : 'cargando')

  useEffect(() => {
    if (demo) {
      carrito.vaciar()
      return
    }
    if (!pagoId || pagoId === 'null') {
      // Sin pago: la clienta regresó de Mercado Pago sin pagar.
      setEstado('rechazado')
      return
    }
    if (!folio) {
      setEstado('desconocido')
      return
    }
    let vivo = true
    fetch(`/api/tienda/estado?folio=${encodeURIComponent(folio)}&payment_id=${encodeURIComponent(pagoId)}`)
      .then((r) => r.json())
      .then((j: { estado?: Estado }) => {
        if (!vivo) return
        const e = j.estado ?? 'desconocido'
        setEstado(e)
        if (e === 'aprobado' || e === 'pendiente') carrito.vaciar()
        if (e === 'aprobado' && compra) medirUnaVez(compra)
      })
      .catch(() => vivo && setEstado('desconocido'))
    return () => {
      vivo = false
    }
  }, [demo, folio, pagoId, compra])

  const zonas = compra ? compra.pedido.lineas.map((l) => l.nombre).join(' y ') : 'mi paquete'
  const sucursal = compra ? nombreSucursalTienda(compra.sucursal) : 'mi sucursal'
  const whatsapp = folio ? buildCompraWhatsAppUrl(folio, zonas, sucursal) : null

  const titulo =
    estado === 'aprobado'
      ? '¡Compra confirmada!'
      : estado === 'pendiente'
        ? 'Tu pago está en proceso'
        : estado === 'rechazado'
          ? 'No se completó el pago'
          : estado === 'cargando'
            ? 'Confirmando tu pago…'
            : 'Estamos revisando tu pago'

  return (
    <main className="mx-auto max-w-3xl px-6 pt-[calc(8rem+var(--anuncio-h,0px))] pb-24 sm:px-10">
      {demo && (
        <p className="mb-6 inline-block rounded-full bg-lila px-4 py-1.5 text-[14px] font-semibold text-ciruela">
          Modo demostración: no se cobró nada
        </p>
      )}
      <PageHeading>{titulo}</PageHeading>

      {folio && (
        <p className="mt-4 text-[17px] text-neutral-700">
          Folio <span className="font-semibold tracking-wide text-ink">{folio}</span>
        </p>
      )}

      {estado === 'pendiente' && (
        <p className="mt-5 max-w-[60ch] text-[17px] text-neutral-700">
          Si pagaste en OXXO o por transferencia, Mercado Pago puede tardar en confirmarlo. Te avisamos por WhatsApp en cuanto se acredite.
        </p>
      )}
      {estado === 'rechazado' && (
        <>
          <p className="mt-5 max-w-[60ch] text-[17px] text-neutral-700">
            No se hizo ningún cargo. Tu carrito sigue guardado para que lo intentes de nuevo, con otra tarjeta u otro método.
          </p>
          <Link to="/comprar" className="mt-8 inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
            Volver a intentar
          </Link>
        </>
      )}
      {estado === 'desconocido' && (
        <p className="mt-5 max-w-[60ch] text-[17px] text-neutral-700">
          No pudimos confirmar tu pago desde aquí. Si ya te llegó el correo de Mercado Pago, tu compra está registrada: escríbenos con tu folio.
        </p>
      )}

      {compra && (estado === 'aprobado' || estado === 'pendiente') && (
        <div className="mt-10 rounded-card bg-rosa-satin p-6">
          <ul className="space-y-2 text-[15px]">
            {compra.pedido.lineas.map((l, i) => (
              <li key={l.slug + i} className="flex justify-between gap-4">
                <span className="text-ink">{l.nombre}</span>
                <span className="tabular-nums text-ink">{$(l.precio)}</span>
              </li>
            ))}
            {compra.pedido.regalo && (
              <li className="flex justify-between gap-4">
                <span className="text-ink">
                  {compra.pedido.regalo.nombre} <span className="font-semibold text-magenta">de regalo</span>
                </span>
                <span className="text-magenta">$0</span>
              </li>
            )}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-neutral-700">Sucursal</dt>
              <dd className="text-ink">{sucursal}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-700">{compra.modalidad === 'anticipo' ? 'Anticipo pagado' : 'Pagado'}</dt>
              <dd className="font-semibold tabular-nums text-ink">{$(compra.pedido.cobrarHoy)}</dd>
            </div>
            {compra.pedido.restante > 0 && (
              <div className="flex justify-between">
                <dt className="text-neutral-700">Pagas en tu primera sesión</dt>
                <dd className="tabular-nums text-ink">{$(compra.pedido.restante)}</dd>
              </div>
            )}
          </dl>
          <p className="mt-4 text-[14px] text-neutral-600">Tu paquete tiene vigencia de {CATALOGO.vigenciaMeses} meses a partir de hoy.</p>
        </div>
      )}

      {whatsapp && (estado === 'aprobado' || estado === 'pendiente' || estado === 'desconocido') && (
        <div className="mt-10">
          <h2 className="text-[22px] text-ink">{estado === 'aprobado' ? 'Siguiente paso: agenda tu primera sesión' : 'Escríbenos con tu folio'}</h2>
          <p className="mt-2 text-[16px] text-neutral-700">Mándanos tu folio por WhatsApp y te damos los horarios disponibles en tu sucursal.</p>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900"
          >
            Agendar por WhatsApp
          </a>
        </div>
      )}
    </main>
  )
}
