import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { FotoProducto } from '../components/tienda/FotoProducto'
import { ProductoCard } from '../components/tienda/ProductoCard'
import { BTN_PRIMARIO, BTN_SECUNDARIO, ENLACE, GRIS, dinero } from '../components/tienda/estilo'
import { SUCURSALES } from '../data/sucursales'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { CATALOGO, cajon, carrito, producto, useTiendaVisible } from '../lib/tienda'
import { NotFound } from './NotFound'

/*
 * /tienda/:slug (dic/26): página de producto como la del tema Dawn de
 * Shopify. Galería a la izquierda; a la derecha marca, nombre, precio,
 * variante, "Agregar al carrito" / "Comprar ahora", disponibilidad en
 * sucursales y los detalles en filas plegables con ícono.
 */

function Fila({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <details className="group border-b border-[#dedede]">
      <summary className="flex min-h-[58px] cursor-pointer list-none items-center gap-3 text-[15px] text-[#121212] [&::-webkit-details-marker]:hidden">
        <span className="text-[#121212]">{icono}</span>
        <span className="flex-1">{titulo}</span>
        <svg viewBox="0 0 10 6" className="h-[6px] w-[10px] transition-transform group-open:rotate-180" aria-hidden="true">
          <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </summary>
      <div className={`pb-5 pl-8 text-[14px] leading-relaxed ${GRIS}`}>{children}</div>
    </details>
  )
}

const ic = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const ICONO = {
  incluye: ic(<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9" />),
  pasos: ic(<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />),
  devolucion: ic(<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />),
  regalo: ic(<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1Zm0 0c1.5-3 5-3 5-1s-3 1-5 1Z" />),
}

export function TiendaProducto() {
  const { slug } = useParams()
  const p = slug ? producto(slug) : undefined
  const visible = useTiendaVisible()
  const navigate = useNavigate()
  const [opcion, setOpcion] = useState(p?.opciones?.[0]?.slug)
  const [sucursalesAbiertas, setSucursalesAbiertas] = useState(false)

  useDocumentMeta({
    title: p ? `${p.nombre}: paquete de depilación láser` : 'Producto no encontrado',
    description: p ? `Compra en línea tu paquete de ${p.sesiones} sesiones de depilación láser de ${p.nombre.toLowerCase()}.` : '',
    noindex: !p || !CATALOGO.activa,
  })

  if (!p) return <NotFound />
  if (!visible) return <Navigate to="/tienda" replace />

  const agregar = () => carrito.agregar({ slug: p.slug, ...(opcion ? { opcion } : {}) })
  const relacionados = CATALOGO.productos.filter((x) => x.grupo === p.grupo && x.slug !== p.slug).slice(0, 4)
  const enOferta = p.tachado !== null

  return (
    <main className="shop bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-[calc(6rem+var(--anuncio-h,0px))] pb-24 sm:px-12 sm:pt-[calc(7.5rem+var(--anuncio-h,0px))]">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:gap-16">
          {/* Galería */}
          <div className="md:sticky md:top-28 md:self-start">
            <FotoProducto slug={p.slug} opcion={opcion} nombre={p.nombre} proporcion="1:1" sizes="(min-width: 768px) 55vw, 100vw" prioridad />
            {p.opciones && (
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {p.opciones.map((o) => (
                  <button
                    key={o.slug}
                    type="button"
                    onClick={() => setOpcion(o.slug)}
                    aria-label={`Ver ${o.nombre.toLowerCase()}`}
                    className={`overflow-hidden border-2 ${opcion === o.slug ? 'border-[#121212]' : 'border-transparent'}`}
                  >
                    <FotoProducto slug={p.slug} opcion={o.slug} nombre={p.nombre} proporcion="1:1" sizes="120px" compacta />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div>
            <p className={`text-[12px] tracking-[0.13em] uppercase ${GRIS}`}>Cire Depilación</p>
            <h1 className="mt-2 text-[32px] leading-tight font-normal sm:text-[40px]">{p.nombre}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[18px] tabular-nums">
              {enOferta && <s className={GRIS}>{dinero(p.tachado!)}</s>}
              <span>{dinero(p.precio)} MXN</span>
              {enOferta && <span className="rounded-full bg-ink px-3 py-1 text-[12px] text-white">Oferta</span>}
            </div>
            <p className={`mt-2 text-[13px] ${GRIS}`}>
              Impuestos incluidos.
              {CATALOGO.msiMaximo > 1 && ` Hasta ${CATALOGO.msiMaximo} meses sin intereses de ${dinero(p.precio / CATALOGO.msiMaximo)}.`}
            </p>

            {p.opciones && (
              <fieldset className="mt-6">
                <legend className="text-[14px] text-[#121212]">Mitad</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.opciones.map((o) => (
                    <button
                      key={o.slug}
                      type="button"
                      aria-pressed={opcion === o.slug}
                      onClick={() => setOpcion(o.slug)}
                      className={`min-h-11 rounded-full border px-5 text-[14px] transition-colors ${
                        opcion === o.slug ? 'border-[#121212] bg-[#121212] text-white' : 'border-[#121212]/55 bg-white text-[#121212] hover:border-[#121212]'
                      }`}
                    >
                      {o.nombre}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-7 grid max-w-[440px] gap-2.5">
              <button
                type="button"
                className={BTN_SECUNDARIO}
                onClick={() => {
                  agregar()
                  cajon.abrir()
                }}
              >
                Agregar al carrito
              </button>
              <button
                type="button"
                className={BTN_PRIMARIO}
                onClick={() => {
                  agregar()
                  navigate('/comprar')
                }}
              >
                Comprar ahora
              </button>
            </div>

            {/* Disponibilidad en sucursales, como "Retiro disponible en…" de Shopify. */}
            <div className="mt-6 flex max-w-[440px] gap-2.5 text-[14px]">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#108043]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <p>
                  Disponible en <span className="font-semibold">{SUCURSALES.length} sucursales</span>
                </p>
                <p className={`text-[13px] ${GRIS}`}>Eliges tu sucursal al pagar y agendas tu primera sesión por WhatsApp.</p>
                <button
                  type="button"
                  onClick={() => setSucursalesAbiertas((v) => !v)}
                  aria-expanded={sucursalesAbiertas}
                  className={`mt-1.5 text-[13px] ${ENLACE}`}
                >
                  {sucursalesAbiertas ? 'Ocultar sucursales' : 'Ver sucursales'}
                </button>
                {sucursalesAbiertas && (
                  <ul className="mt-3 space-y-3 border-t border-[#dedede] pt-3">
                    {SUCURSALES.map((s) => (
                      <li key={s.slug}>
                        <p className="font-semibold">{s.nombre}</p>
                        <p className={`text-[13px] ${GRIS}`}>{s.direccion}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <p className={`mt-7 max-w-[60ch] text-[15px] leading-relaxed ${GRIS}`}>
              {p.cobertura ?? `Paquete de ${p.sesiones} sesiones de depilación láser en ${p.nombre.toLowerCase()}.`} Láser diodo con punta de zafiro
              que enfría la piel durante la sesión.
            </p>

            <div className="mt-7 border-t border-[#dedede]">
              {CATALOGO.regalo.activo && (
                <Fila icono={ICONO.regalo} titulo="Zona de regalo">
                  {CATALOGO.regalo.titulo}. Al pagar eliges una:{' '}
                  {CATALOGO.regalo.zonas.map((z) => z.nombre.toLowerCase()).join(', ')}. Un regalo por compra.
                </Fila>
              )}
              <Fila icono={ICONO.incluye} titulo="Qué incluye">
                <ul className="list-disc space-y-1 pl-4">
                  <li>{p.sesiones} sesiones de depilación láser.</li>
                  <li>Valoración de tu tipo de piel y vello en la primera visita.</li>
                  <li>Vigencia de {CATALOGO.vigenciaMeses} meses desde la compra.</li>
                </ul>
              </Fila>
              <Fila icono={ICONO.pasos} titulo="Cómo funciona tu compra">
                <ol className="list-decimal space-y-1 pl-4">
                  <li>
                    {CATALOGO.permitirAnticipo
                      ? `Pagas en línea, completo o con un anticipo de ${dinero(CATALOGO.anticipo)}.`
                      : `Pagas tu paquete completo en línea${CATALOGO.msiMaximo > 1 ? `, hasta en ${CATALOGO.msiMaximo} meses sin intereses` : ''}.`}
                  </li>
                  <li>Recibes tu número de pedido.</li>
                  <li>Eliges el día y la hora de tu primera sesión en la agenda de tu sucursal, con tus datos ya llenos.</li>
                </ol>
              </Fila>
              <Fila icono={ICONO.devolucion} titulo="Devoluciones">
                Si en tu primera visita no eres candidata, te devolvemos el 100%. Si cancelas antes de tu primera sesión, dentro de
                los 5 días hábiles siguientes a la compra, también.{' '}
                <Link to="/terminos-y-condiciones" className={ENLACE}>
                  Política completa
                </Link>
              </Fila>
            </div>
          </div>
        </div>

        {relacionados.length > 0 && (
          <section className="mt-24" aria-labelledby="relacionados">
            <h2 id="relacionados" className="text-[24px] font-normal">
              También te puede interesar
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 lg:grid-cols-4">
              {relacionados.map((x) => (
                <ProductoCard key={x.slug} p={x} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
