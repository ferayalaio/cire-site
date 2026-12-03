import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeading } from '../components/PageShell'
import { CuponPromo } from '../components/ZonasGrid'
import { FotoProducto } from '../components/tienda/FotoProducto'
import { ProductoCard } from '../components/tienda/ProductoCard'
import { formatPrecio } from '../data/precios'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { CATALOGO, GRUPOS, cajon, carrito, producto, useTiendaVisible } from '../lib/tienda'
import { NotFound } from './NotFound'

/*
 * /tienda/:slug (dic/26): página de producto al estilo Shopify. Foto grande
 * a la izquierda; a la derecha precio, la mitad a elegir (si aplica),
 * "Agregar al carrito" y "Comprar ahora", y debajo los detalles en acordeón.
 */

function Detalle({ titulo, children, abierto = false }: { titulo: string; children: ReactNode; abierto?: boolean }) {
  return (
    <details className="group border-b border-linea" open={abierto}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        {titulo}
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" fill="none" aria-hidden="true">
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="pb-5 text-[15px] leading-relaxed text-neutral-700">{children}</div>
    </details>
  )
}

function Confianza({ children, icono }: { children: ReactNode; icono: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-[14px] text-neutral-700">
      <span className="mt-0.5 text-morado-700">{icono}</span>
      <span>{children}</span>
    </li>
  )
}

const ICONO = {
  candado: (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  regreso: (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
      <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
}

export function TiendaProducto() {
  const { slug } = useParams()
  const p = slug ? producto(slug) : undefined
  const visible = useTiendaVisible()
  const navigate = useNavigate()
  const [opcion, setOpcion] = useState(p?.opciones?.[0]?.slug)

  useDocumentMeta({
    title: p ? `${p.nombre}: paquete de depilación láser` : 'Producto no encontrado',
    description: p ? `Compra en línea tu paquete de ${p.sesiones} sesiones de depilación láser de ${p.nombre.toLowerCase()}.` : '',
    noindex: !p || !CATALOGO.activa,
  })

  if (!p) return <NotFound />
  if (!visible) return <Navigate to="/tienda" replace />

  const agregar = () => carrito.agregar({ slug: p.slug, ...(opcion ? { opcion } : {}) })
  const grupo = GRUPOS.find((g) => g.slug === p.grupo)
  const relacionados = CATALOGO.productos.filter((x) => x.grupo === p.grupo && x.slug !== p.slug).slice(0, 4)
  const ahorro = p.tachado ? p.tachado - p.precio : 0

  return (
    <main className="mx-auto max-w-6xl px-6 pt-[calc(6.5rem+var(--anuncio-h,0px))] pb-24 sm:px-10 sm:pt-[calc(8rem+var(--anuncio-h,0px))]">
      <nav aria-label="Ruta" className="mb-6 flex flex-wrap items-center gap-2 text-[14px] text-neutral-600">
        <Link to="/tienda" className="hover:text-ink hover:underline hover:underline-offset-4">Tienda</Link>
        <span aria-hidden="true">/</span>
        <span>{grupo?.nombre}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-14">
        <div className="md:sticky md:top-28 md:self-start">
          <FotoProducto
            slug={p.slug}
            opcion={opcion}
            nombre={p.nombre}
            sizes="(min-width: 768px) 50vw, 100vw"
            prioridad
            className="rounded-card"
          />
        </div>

        <div>
          <PageHeading className="!text-[2.25rem] sm:!text-[2.75rem]">{p.nombre}</PageHeading>
          <p className="mt-2 text-[15px] text-neutral-600">Paquete de {p.sesiones} sesiones · láser diodo</p>

          <p className="mt-5 flex flex-wrap items-baseline gap-x-3 tabular-nums">
            <span className="text-[30px] font-semibold leading-none tracking-[-0.02em] text-ink">{formatPrecio(p.precio)} MXN</span>
            {p.tachado && <s className="text-[17px] text-neutral-500">{formatPrecio(p.tachado)}</s>}
            {ahorro > 0 && (
              <span className="rounded-btn bg-ink px-2 py-1 text-[12px] font-semibold text-white">Ahorras {formatPrecio(ahorro)}</span>
            )}
          </p>
          <p className="mt-2 text-[14px] text-neutral-600">
            Impuestos incluidos.{CATALOGO.msiMaximo > 1 && ` Hasta ${CATALOGO.msiMaximo} meses sin intereses de ${formatPrecio(Math.ceil(p.precio / CATALOGO.msiMaximo))}.`}
          </p>

          {CATALOGO.regalo.activo && (
            <div className="mt-6 rounded-card bg-rosa-promo/60 p-4">
              <CuponPromo nombre="Regalo" hasta="en línea" />
              <p className="mt-2 text-[15px] text-ink">
                <span className="font-semibold">{CATALOGO.regalo.titulo}.</span> Al comprar eliges tu zona de regalo:{' '}
                {CATALOGO.regalo.zonas.map((z) => z.nombre.toLowerCase()).join(', ')}.
              </p>
            </div>
          )}

          {p.opciones && (
            <fieldset className="mt-6">
              <legend className="text-[14px] font-semibold text-ink">Mitad</legend>
              <div className="mt-2 flex gap-2">
                {p.opciones.map((o) => (
                  <button
                    key={o.slug}
                    type="button"
                    aria-pressed={opcion === o.slug}
                    onClick={() => setOpcion(o.slug)}
                    className={`min-h-11 rounded-btn px-5 text-[15px] font-semibold transition-colors ${
                      opcion === o.slug ? 'bg-ink text-white' : 'border border-ink/20 bg-white text-ink hover:border-ink'
                    }`}
                  >
                    {o.nombre}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-7 grid gap-3">
            <button
              type="button"
              onClick={() => {
                agregar()
                cajon.abrir()
              }}
              className="min-h-13 rounded-btn border border-ink bg-white px-6 py-3.5 text-[16px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
            >
              Agregar al carrito
            </button>
            <button
              type="button"
              onClick={() => {
                agregar()
                navigate('/comprar')
              }}
              className="min-h-13 rounded-btn bg-ink px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-blush-900"
            >
              Comprar ahora
            </button>
          </div>

          <ul className="mt-6 space-y-2.5">
            <Confianza icono={ICONO.candado}>Pago seguro con Mercado Pago. Cire no ve los datos de tu tarjeta.</Confianza>
            <Confianza icono={ICONO.regreso}>Si en tu primera visita no eres candidata, te devolvemos el 100%.</Confianza>
            <Confianza icono={ICONO.pin}>Eliges tu sucursal: Polanco, Del Valle, Coapa, Oriente o Metepec.</Confianza>
          </ul>

          <div className="mt-8 border-t border-linea">
            <Detalle titulo="Qué incluye" abierto>
              {p.cobertura && <p className="mb-3">{p.cobertura}</p>}
              <ul className="list-disc space-y-1 pl-5">
                <li>{p.sesiones} sesiones de depilación láser en {p.nombre.toLowerCase()}.</li>
                <li>Láser diodo con punta de zafiro que enfría la piel durante la sesión.</li>
                <li>Valoración de tu tipo de piel y vello en la primera visita.</li>
                <li>Vigencia de {CATALOGO.vigenciaMeses} meses desde la compra.</li>
              </ul>
            </Detalle>
            <Detalle titulo="Cómo funciona tu compra">
              <ol className="list-decimal space-y-1 pl-5">
                <li>Pagas en línea, completo o con un anticipo de {formatPrecio(CATALOGO.anticipo)}.</li>
                <li>Recibes tu folio de compra.</li>
                <li>Nos escribes por WhatsApp con tu folio y agendamos tu primera sesión en tu sucursal.</li>
              </ol>
            </Detalle>
            <Detalle titulo="Devoluciones">
              <p>
                Si cancelas antes de tu primera sesión, dentro de los 5 días hábiles siguientes a la compra, te devolvemos todo.
                Consulta la{' '}
                <Link to="/terminos-y-condiciones" className="font-semibold text-ink underline underline-offset-4">
                  política completa
                </Link>
                .
              </p>
            </Detalle>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-24" aria-labelledby="relacionados">
          <h2 id="relacionados" className="text-[28px] text-ink">
            También te puede interesar
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {relacionados.map((x) => (
              <ProductoCard key={x.slug} p={x} />
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
