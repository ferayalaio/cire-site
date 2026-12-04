import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LogoCheckout } from '../components/tienda/LogoCheckout'
import { ResumenPedido } from '../components/tienda/ResumenPedido'
import { ENLACE, GRIS, dinero } from '../components/tienda/estilo'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackPurchase } from '../lib/analytics'
import { CATALOGO, carrito, datosAgendaLocales, leerUltimaCompra, nombreSucursalTienda, urlAgendaCompra } from '../lib/tienda'
import type { DatosAgenda, UltimaCompra } from '../lib/tienda'
import { buildCompraWhatsAppUrl } from '../lib/whatsapp'

/*
 * /comprar/confirmacion (dic/26), la página de "Gracias" de Shopify. Mercado
 * Pago regresa acá con `?folio=…&payment_id=…&status=…`. El estado que se
 * muestra NO es el de la URL (se puede editar a mano): se pregunta a la API,
 * que lo consulta en Mercado Pago. El aviso al equipo lo manda el webhook, no
 * esta página, así que llega aunque la clienta cierre la pestaña.
 */

type Estado = 'cargando' | 'aprobado' | 'pendiente' | 'rechazado' | 'desconocido'

const $ = dinero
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
  return <div className="mt-5 rounded-[5px] border border-[#dedede] bg-white p-5">{children}</div>
}

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[14px] font-semibold">{titulo}</dt>
      <dd className={`mt-1 text-[14px] ${GRIS}`}>{children}</dd>
    </div>
  )
}

function Icono({ estado }: { estado: Estado }) {
  const ok = estado === 'aprobado'
  const mal = estado === 'rechazado'
  return (
    <span
      aria-hidden="true"
      className={`flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border-2 ${
        ok ? 'border-ink text-ink' : mal ? 'border-[#dd1d1d] text-[#dd1d1d]' : 'border-[#707070] text-[#707070]'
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
  // Datos para la agenda: del servidor (confirmados con Mercado Pago y firmados) o, en demostración, del navegador.
  const [agenda, setAgenda] = useState<DatosAgenda | null>(() => (demo && compra ? (compra.agenda ?? datosAgendaLocales(compra)) : null))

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
        if (e === 'aprobado') {
          fetch(`/api/tienda/agenda?folio=${encodeURIComponent(folio)}&payment_id=${encodeURIComponent(pagoId)}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((d: DatosAgenda | null) => vivo && setAgenda(d ?? (compra ? datosAgendaLocales(compra) : null)))
            .catch(() => vivo && compra && setAgenda(datosAgendaLocales(compra)))
        }
      })
      .catch(() => vivo && setEstado('desconocido'))
    return () => {
      vivo = false
    }
  }, [demo, folio, pagoId, compra])

  const zonas = compra ? compra.pedido.lineas.map((l) => l.nombre).join(' y ') : 'mi paquete'
  const sucursal = compra ? nombreSucursalTienda(compra.sucursal) : 'mi sucursal'
  const whatsapp = folio ? buildCompraWhatsAppUrl(folio, zonas, sucursal) : null
  const urlAgenda = folio && agenda ? urlAgendaCompra(folio, agenda) : null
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
    <div className="shop min-h-screen bg-white lg:grid lg:grid-cols-2">
      <main className="px-5 pt-5 pb-16 lg:border-r lg:border-[#dedede] lg:px-[38px] lg:pt-9">
        <div className="mx-auto max-w-[540px] lg:mr-0 lg:ml-auto">
          <LogoCheckout />

          {demo && (
            <p className="mt-6 rounded-[5px] border border-[#e0b252] bg-[#fff8e5] px-4 py-3 text-[14px]">
              Modo demostración: no se cobró nada
            </p>
          )}

          <div className="mt-8 flex items-center gap-4">
            <Icono estado={estado} />
            <div>
              {folio && <p className={`text-[14px] ${GRIS}`}>Confirmación #{folio}</p>}
              <h1 className="text-[24px] leading-tight font-semibold">{titulo}</h1>
            </div>
          </div>

          {estado === 'aprobado' && (
            <Caja>
              <h2 className="text-[18px] font-semibold">Tu compra está confirmada</h2>
              <p className="mt-1.5 text-[14px] text-[#707070]">
                {!demo && compra?.correo ? `Mercado Pago te mandó el comprobante a ${compra.correo}. ` : ''}
                Siguiente paso: elige el día y la hora de tu primera sesión en {sucursal}. Tus datos ya están llenos.
              </p>
              {urlAgenda ? (
                <a
                  href={urlAgenda}
                  className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[5px] bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
                    <path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" strokeLinecap="round" />
                  </svg>
                  Agendar mi primera cita
                </a>
              ) : (
                <p className="mt-4 text-[14px] text-[#707070]">Preparando tu enlace para agendar…</p>
              )}
              {demo && urlAgenda && (
                <p className="mt-3 rounded-[5px] border border-[#e0b252] bg-[#fff8e5] px-3 py-2 text-[13px]">
                  {agenda?.firma
                    ? 'Prueba: al reservar se crea una cita real 💰 en el calendario de la sucursal y se manda el aviso de venta al equipo. Bórrala después.'
                    : 'Demostración: este botón abre la agenda real de la sucursal. Puedes ver tus datos llenos, pero no termines la reserva o se creará una cita de verdad.'}
                </p>
              )}
              {whatsapp && (
                <p className="mt-3 text-center text-[14px]">
                  ¿Prefieres que te ayudemos?{' '}
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                    Escríbenos por WhatsApp
                  </a>
                </p>
              )}
            </Caja>
          )}

          {estado === 'pendiente' && (
            <Caja>
              <h2 className="text-[18px] font-semibold">Esperando la confirmación de tu pago</h2>
              <p className="mt-1.5 text-[14px] text-[#707070]">
                Si pagaste en OXXO o por transferencia, Mercado Pago puede tardar en confirmarlo. Te avisamos por WhatsApp en cuanto se acredite.
              </p>
            </Caja>
          )}

          {estado === 'rechazado' && (
            <Caja>
              <p className="text-[14px] text-[#707070]">
                No se hizo ningún cargo. Tu carrito sigue guardado para que lo intentes de nuevo, con otra tarjeta u otro método.
              </p>
              <Link to="/comprar" className="mt-4 inline-flex min-h-[52px] items-center rounded-[5px] bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
                Volver a intentar
              </Link>
            </Caja>
          )}

          {estado === 'desconocido' && (
            <Caja>
              <p className="text-[14px] text-[#707070]">
                No pudimos confirmar tu pago desde aquí. Si ya te llegó el correo de Mercado Pago, tu compra está registrada: escríbenos con tu folio.
              </p>
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-[52px] items-center rounded-[5px] bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
                  Escribir por WhatsApp
                </a>
              )}
            </Caja>
          )}

          {conPedido && (
            <Caja>
              <h2 className="text-[18px] font-semibold">Datos del pedido</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <Dato titulo="Información de contacto">
                  {compra.nombre}
                  {compra.correo && <span className="block">{compra.correo}</span>}
                </Dato>
                <Dato titulo="Sucursal">{sucursal}</Dato>
                <Dato titulo="Método de pago">
                  Mercado Pago · {compra.modalidad === 'anticipo' ? 'Anticipo' : 'Pago completo'} de {$(compra.pedido.cobrarHoy)}
                  {compra.pedido.restante > 0 && <span className="block">Pagas {$(compra.pedido.restante)} en tu primera sesión</span>}
                </Dato>
                <Dato titulo="Vigencia">{CATALOGO.vigenciaMeses} meses a partir de hoy</Dato>
              </dl>
            </Caja>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[14px]">
            <span>
              ¿Necesitas ayuda?{' '}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                  Contáctanos
                </a>
              )}
            </span>
            <Link to="/tienda" className="inline-flex min-h-[52px] items-center rounded-[5px] bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
              Seguir comprando
            </Link>
          </div>

          {conPedido && (
            <div className="mt-10 lg:hidden">
              <h2 className="mb-4 text-[18px] font-semibold">Resumen del pedido</h2>
              <ResumenPedido pedido={compra.pedido} items={compra.items ?? []} modalidad={compra.modalidad} />
            </div>
          )}
        </div>
      </main>

      <aside className="hidden bg-[#f5f5f5] lg:block">
        {conPedido && (
          <div className="sticky top-0 max-w-[440px] px-[38px] pt-[110px] pb-10">
            <ResumenPedido pedido={compra.pedido} items={compra.items ?? []} modalidad={compra.modalidad} />
          </div>
        )}
      </aside>
    </div>
  )
}
