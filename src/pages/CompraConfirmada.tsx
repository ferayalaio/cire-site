import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LogoCheckout } from '../components/tienda/LogoCheckout'
import { ResumenPedido } from '../components/tienda/ResumenPedido'
import { formatPrecio } from '../data/precios'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackPurchase } from '../lib/analytics'
import { CATALOGO, carrito, leerUltimaCompra, nombreSucursalTienda } from '../lib/tienda'
import type { UltimaCompra } from '../lib/tienda'
import { buildCompraWhatsAppUrl } from '../lib/whatsapp'

/*
 * /comprar/confirmacion (dic/26), la página de "Gracias" de Shopify. Mercado
 * Pago regresa acá con `?folio=…&payment_id=…&status=…`. El estado que se
 * muestra NO es el de la URL (se puede editar a mano): se pregunta a la API,
 * que lo consulta en Mercado Pago. El aviso al equipo lo manda el webhook, no
 * esta página, así que llega aunque la clienta cierre la pestaña.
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

function Caja({ children }: { children: ReactNode }) {
  return <div className="mt-5 rounded-card border border-black/15 bg-white p-5">{children}</div>
}

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[14px] font-semibold text-ink">{titulo}</dt>
      <dd className="mt-0.5 text-[14px] text-neutral-700">{children}</dd>
    </div>
  )
}

function Icono({ estado }: { estado: Estado }) {
  const ok = estado === 'aprobado'
  const mal = estado === 'rechazado'
  return (
    <span
      aria-hidden="true"
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 ${
        ok ? 'border-morado-700 text-morado-700' : mal ? 'border-blush-600 text-blush-600' : 'border-neutral-400 text-neutral-500'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        {ok ? (
          <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        ) : mal ? (
          <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M12 7v5.5l3.5 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  )
}

export function CompraConfirmada() {
  useDocumentMeta({ title: 'Gracias por tu compra', description: 'Confirmación de tu compra en línea.', noindex: true })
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
  const primerNombre = compra?.nombre.split(' ')[0]

  const titulo =
    estado === 'aprobado'
      ? `¡Gracias${primerNombre ? `, ${primerNombre}` : ''}!`
      : estado === 'pendiente'
        ? 'Tu pago está en proceso'
        : estado === 'rechazado'
          ? 'No se completó el pago'
          : estado === 'cargando'
            ? 'Confirmando tu pago…'
            : 'Estamos revisando tu pago'

  const conPedido = compra && (estado === 'aprobado' || estado === 'pendiente')

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <main className="px-6 pt-6 pb-16 lg:border-r lg:border-linea lg:px-12 lg:pt-10">
        <div className="mx-auto max-w-xl lg:mr-0 lg:ml-auto">
          <LogoCheckout />

          {demo && (
            <p className="mt-8 inline-block rounded-full bg-lila px-4 py-1.5 text-[13px] font-semibold text-ciruela">
              Modo demostración: no se cobró nada
            </p>
          )}

          <div className="mt-8 flex items-center gap-4">
            <Icono estado={estado} />
            <div>
              {folio && <p className="text-[14px] text-neutral-600">Pedido {folio}</p>}
              <h1 className="text-[28px] leading-tight text-ink">{titulo}</h1>
            </div>
          </div>

          {estado === 'aprobado' && (
            <Caja>
              <h2 className="text-[18px] text-ink">Tu compra está confirmada</h2>
              <p className="mt-1.5 text-[15px] text-neutral-700">
                {compra?.correo ? `Mercado Pago te mandó el comprobante a ${compra.correo}. ` : ''}
                Siguiente paso: escríbenos con tu folio y te damos los horarios disponibles en tu sucursal.
              </p>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900 sm:w-auto"
                >
                  Agendar mi primera sesión por WhatsApp
                </a>
              )}
            </Caja>
          )}

          {estado === 'pendiente' && (
            <Caja>
              <h2 className="text-[18px] text-ink">Esperando la confirmación de tu pago</h2>
              <p className="mt-1.5 text-[15px] text-neutral-700">
                Si pagaste en OXXO o por transferencia, Mercado Pago puede tardar en confirmarlo. Te avisamos por WhatsApp en cuanto se acredite.
              </p>
            </Caja>
          )}

          {estado === 'rechazado' && (
            <Caja>
              <p className="text-[15px] text-neutral-700">
                No se hizo ningún cargo. Tu carrito sigue guardado para que lo intentes de nuevo, con otra tarjeta u otro método.
              </p>
              <Link to="/comprar" className="mt-4 inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
                Volver a intentar
              </Link>
            </Caja>
          )}

          {estado === 'desconocido' && (
            <Caja>
              <p className="text-[15px] text-neutral-700">
                No pudimos confirmar tu pago desde aquí. Si ya te llegó el correo de Mercado Pago, tu compra está registrada: escríbenos con tu folio.
              </p>
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
                  Escribir por WhatsApp
                </a>
              )}
            </Caja>
          )}

          {conPedido && (
            <Caja>
              <h2 className="text-[18px] text-ink">Datos del pedido</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <Dato titulo="Contacto">
                  {compra.nombre}
                  {compra.correo && <span className="block">{compra.correo}</span>}
                </Dato>
                <Dato titulo="Sucursal">{sucursal}</Dato>
                <Dato titulo="Forma de pago">
                  {compra.modalidad === 'anticipo' ? 'Anticipo' : 'Pago completo'} · {$(compra.pedido.cobrarHoy)}
                  {compra.pedido.restante > 0 && <span className="block">Pagas {$(compra.pedido.restante)} en tu primera sesión</span>}
                </Dato>
                <Dato titulo="Vigencia">{CATALOGO.vigenciaMeses} meses a partir de hoy</Dato>
              </dl>
            </Caja>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-linea pt-5 text-[14px]">
            <span className="text-neutral-700">
              ¿Necesitas ayuda?{' '}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">
                  Escríbenos
                </a>
              )}
            </span>
            <Link to="/tienda" className="inline-flex min-h-11 items-center rounded-btn border border-ink/20 px-5 font-semibold text-ink hover:border-ink">
              Seguir comprando
            </Link>
          </div>

          {conPedido && (
            <div className="mt-10 lg:hidden">
              <h2 className="mb-4 text-[18px] text-ink">Resumen</h2>
              <ResumenPedido pedido={compra.pedido} items={compra.items ?? []} modalidad={compra.modalidad} />
            </div>
          )}
        </div>
      </main>

      <aside className="hidden bg-rosa-satin lg:block">
        {conPedido && (
          <div className="sticky top-0 max-w-md px-12 pt-24 pb-12">
            <ResumenPedido pedido={compra.pedido} items={compra.items ?? []} modalidad={compra.modalidad} />
          </div>
        )}
      </aside>
    </div>
  )
}
