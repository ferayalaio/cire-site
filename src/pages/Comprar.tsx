import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeading } from '../components/PageShell'
import { formatPrecio } from '../data/precios'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackInitiateCheckout } from '../lib/analytics'
import { getLastSucursal } from '../lib/sucursal-context'
import {
  CATALOGO,
  calcularPedido,
  carrito,
  guardarUltimaCompra,
  producto,
  useCarrito,
} from '../lib/tienda'
import type { Modalidad, Pedido } from '../lib/tienda'

/*
 * /comprar (dic/26): carrito y datos de pago en una sola pantalla. Al enviar,
 * la API arma el cobro en Mercado Pago con los precios del catálogo publicado
 * (nunca con los de esta pantalla) y la clienta se va a pagar allá. Sin
 * credenciales de Mercado Pago la API responde en modo demostración y se pasa
 * directo a la confirmación.
 */

const $ = (n: number) => formatPrecio(n) ?? ''

const INPUT =
  'mt-1.5 block w-full rounded-btn border border-linea bg-white px-4 py-3 text-[16px] text-ink placeholder:text-neutral-400 focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20'

function Paso({ n, titulo, children, detalle }: { n: number; titulo: string; detalle?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t border-linea pt-8 first:border-t-0 first:pt-0" aria-labelledby={`paso-${n}`}>
      <h2 id={`paso-${n}`} className="flex items-baseline gap-3 text-[22px] text-ink">
        <span className="font-display text-[15px] font-medium text-magenta tabular-nums">0{n}</span>
        {titulo}
      </h2>
      {detalle && <p className="mt-1.5 text-[15px] text-neutral-600">{detalle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Opcion({
  activa,
  onClick,
  children,
  className = '',
}: {
  activa: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      onClick={onClick}
      className={`rounded-card border text-left transition-colors ${
        activa ? 'border-ink bg-rosa-satin ring-1 ring-ink' : 'border-linea bg-white hover:border-ink/40'
      } ${className}`}
    >
      {children}
    </button>
  )
}

function Resumen({ pedido, modalidad }: { pedido: Pedido; modalidad: Modalidad }) {
  return (
    <div className="rounded-card bg-rosa-satin p-6">
      <h2 className="text-[18px] font-semibold text-ink" style={{ fontFamily: 'var(--font-sans)' }}>
        Resumen
      </h2>
      <ul className="mt-4 space-y-2.5 text-[15px]">
        {pedido.lineas.map((l, i) => (
          <li key={l.slug + i} className="flex justify-between gap-4">
            <span className="text-ink">{l.nombre}</span>
            <span className="tabular-nums text-ink">{$(l.precio)}</span>
          </li>
        ))}
        {pedido.regalo && (
          <li className="flex justify-between gap-4">
            <span className="text-ink">
              {pedido.regalo.nombre} <span className="font-semibold text-magenta">de regalo</span>
            </span>
            <span className="tabular-nums">
              <s className="text-neutral-500">{$(pedido.regalo.valor)}</s> <span className="text-magenta">$0</span>
            </span>
          </li>
        )}
      </ul>
      <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-neutral-700">Total del paquete</dt>
          <dd className="tabular-nums text-ink">{$(pedido.total)}</dd>
        </div>
        {modalidad === 'anticipo' && (
          <div className="flex justify-between">
            <dt className="text-neutral-700">Pagas en sucursal</dt>
            <dd className="tabular-nums text-ink">{$(pedido.restante)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold text-ink">Pagas hoy</dt>
          <dd className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
            {$(pedido.cobrarHoy)}
          </dd>
        </div>
      </dl>
      {modalidad === 'completo' && CATALOGO.msiMaximo > 1 && (
        <p className="mt-2 text-[14px] text-neutral-600">Hasta {CATALOGO.msiMaximo} meses sin intereses con tarjetas participantes.</p>
      )}
    </div>
  )
}

export function Comprar() {
  useDocumentMeta({
    title: 'Tu compra',
    description: 'Compra tu paquete de depilación láser en línea.',
    noindex: true,
  })
  const navigate = useNavigate()
  const c = useCarrito()
  const sucursal = c.sucursal ?? getLastSucursal() ?? null
  const pedido = calcularPedido(c.items, c.modalidad, c.regalo)
  const enCarrito = new Set(c.items.map((i) => i.slug))
  const regalos = CATALOGO.regalo.activo ? CATALOGO.regalo.zonas.filter((z) => !enCarrito.has(z.slug)) : []

  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [correo, setCorreo] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [trampa, setTrampa] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (c.items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-6 pt-[calc(8rem+var(--anuncio-h,0px))] pb-24 sm:px-10">
        <PageHeading>Tu compra</PageHeading>
        <p className="mt-5 text-[17px] text-neutral-700">Todavía no elegiste ninguna zona.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/laser/zonas" className="inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
            Ver zonas
          </Link>
          <Link to="/laser/bikini" className="inline-flex min-h-12 items-center rounded-btn border border-ink/20 bg-white px-6 text-[15px] font-semibold text-ink hover:border-ink/50">
            Ver bikini
          </Link>
        </div>
      </main>
    )
  }

  const tel = telefono.replace(/\D/g, '')
  const faltante =
    !sucursal
      ? 'Elige tu sucursal.'
      : regalos.length > 0 && !pedido.regalo
        ? 'Elige tu zona de regalo.'
        : nombre.trim().length < 3
          ? 'Escribe tu nombre completo.'
          : tel.length !== 10
            ? 'Tu celular debe tener 10 dígitos.'
            : !/^\S+@\S+\.\S+$/.test(correo.trim())
              ? 'Revisa tu correo.'
              : !acepta
                ? 'Acepta los términos para continuar.'
                : null

  async function pagar(e: FormEvent) {
    e.preventDefault()
    if (faltante || !sucursal || enviando) {
      setError(faltante)
      return
    }
    setError(null)
    setEnviando(true)
    const cuerpo = {
      items: c.items,
      regalo: pedido.regalo?.slug ?? null,
      sucursal,
      modalidad: c.modalidad,
      cliente: { nombre: nombre.trim(), telefono: tel, correo: correo.trim() },
      acepta,
      empresa: trampa,
    }
    let respuesta: { url?: string; folio?: string; demo?: boolean; error?: string }
    try {
      const r = await fetch('/api/tienda/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(cuerpo),
      })
      respuesta = r.status === 404 && import.meta.env.DEV ? { demo: true, folio: `CIRE-DEV${Date.now().toString(36).slice(-4).toUpperCase()}` } : await r.json()
    } catch {
      respuesta = import.meta.env.DEV
        ? { demo: true, folio: `CIRE-DEV${Date.now().toString(36).slice(-4).toUpperCase()}` }
        : { error: 'No pudimos conectar. Revisa tu internet e intenta de nuevo.' }
    }
    if (!respuesta.folio || respuesta.error) {
      setError(respuesta.error ?? 'No pudimos iniciar el pago. Intenta de nuevo.')
      setEnviando(false)
      return
    }

    guardarUltimaCompra({
      folio: respuesta.folio,
      pedido,
      sucursal,
      modalidad: c.modalidad,
      nombre: nombre.trim(),
      demo: Boolean(respuesta.demo),
    })
    trackInitiateCheckout({
      items: pedido.lineas.map((l) => ({ sku: l.slug, nombre: l.nombre, precio: l.precio })),
      valor: pedido.cobrarHoy,
      sucursal,
      modalidad: c.modalidad,
    })

    if (respuesta.url) {
      window.location.assign(respuesta.url)
    } else {
      navigate(`/comprar/confirmacion?folio=${encodeURIComponent(respuesta.folio)}&demo=1`)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 pt-[calc(6.5rem+var(--anuncio-h,0px))] pb-24 sm:px-10 sm:pt-[calc(8.5rem+var(--anuncio-h,0px))]">
      <PageHeading>Tu compra</PageHeading>
      <p className="mt-4 max-w-[60ch] text-[17px] text-neutral-700">
        Paga en línea y agenda tu primera sesión por WhatsApp con tu folio.
      </p>

      <form onSubmit={pagar} noValidate className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div className="space-y-10">
          <Paso n={1} titulo="Tus zonas" detalle="Cada zona es un paquete de 8 sesiones de láser diodo.">
            <ul className="divide-y divide-linea rounded-card border border-linea bg-white">
              {c.items.map((item, i) => {
                const p = producto(item.slug)
                const linea = pedido.lineas[i]
                if (!p || !linea) return null
                return (
                  <li key={item.slug + (item.opcion ?? '')} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div>
                      <p className="text-[16px] font-semibold text-ink">{linea.nombre}</p>
                      <p className="text-[14px] text-neutral-600">{p.sesiones} sesiones</p>
                      {p.opciones && (
                        <div role="radiogroup" aria-label={`Mitad de ${p.nombre}`} className="mt-2 flex gap-1.5">
                          {p.opciones.map((o) => (
                            <button
                              key={o.slug}
                              type="button"
                              role="radio"
                              aria-checked={item.opcion === o.slug}
                              onClick={() => carrito.cambiarOpcion(i, o.slug)}
                              className={`min-h-9 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                                item.opcion === o.slug ? 'bg-ink text-white' : 'border border-linea text-ink hover:border-ink/40'
                              }`}
                            >
                              {o.nombre}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-right tabular-nums">
                        {p.tachado && <s className="mr-2 text-[14px] text-neutral-500">{$(p.tachado)}</s>}
                        <span className="text-[17px] font-semibold text-ink">{$(p.precio)}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => carrito.quitar(i)}
                        className="min-h-11 text-[14px] text-neutral-600 underline underline-offset-4 hover:text-ink"
                        aria-label={`Quitar ${linea.nombre}`}
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            {c.items.length < CATALOGO.maxZonas && (
              <p className="mt-3 text-[15px] text-neutral-700">
                ¿Otra zona?{' '}
                <Link to="/laser/zonas" className="font-semibold text-ink underline underline-offset-4">
                  Ver zonas
                </Link>{' '}
                ·{' '}
                <Link to="/laser/bikini" className="font-semibold text-ink underline underline-offset-4">
                  Ver bikini
                </Link>
              </p>
            )}
          </Paso>

          {regalos.length > 0 && (
            <Paso n={2} titulo={CATALOGO.regalo.titulo} detalle={CATALOGO.regalo.detalle}>
              <div role="radiogroup" aria-label="Zona de regalo" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {regalos.map((z) => (
                  <Opcion key={z.slug} activa={pedido.regalo?.slug === z.slug} onClick={() => carrito.actualizar({ regalo: z.slug })} className="px-4 py-3.5">
                    <span className="block text-[16px] font-semibold text-ink">{z.nombre}</span>
                    <span className="block text-[14px] text-neutral-600">
                      Valor <s>{$(z.valor)}</s>
                    </span>
                  </Opcion>
                ))}
              </div>
            </Paso>
          )}

          <Paso n={regalos.length > 0 ? 3 : 2} titulo="Tu sucursal" detalle="Tu paquete queda para esta sucursal.">
            <div role="radiogroup" aria-label="Sucursal" className="flex flex-wrap gap-2.5">
              {CATALOGO.sucursales.map((s) => (
                <Opcion key={s.slug} activa={sucursal === s.slug} onClick={() => carrito.actualizar({ sucursal: s.slug })} className="min-h-11 px-5 py-2.5 text-[15px] font-semibold text-ink">
                  {s.nombre}
                </Opcion>
              ))}
            </div>
          </Paso>

          <Paso n={regalos.length > 0 ? 4 : 3} titulo="¿Cómo quieres pagar?">
            <div role="radiogroup" aria-label="Forma de pago" className="grid gap-3 sm:grid-cols-2">
              <Opcion activa={c.modalidad === 'completo'} onClick={() => carrito.actualizar({ modalidad: 'completo' })} className="p-5">
                <span className="block text-[16px] font-semibold text-ink">Pago completo</span>
                <span className="mt-1 block text-[22px] font-semibold tabular-nums text-ink">{$(pedido.total)}</span>
                <span className="mt-1 block text-[14px] text-neutral-600">
                  {CATALOGO.msiMaximo > 1 ? `Hasta ${CATALOGO.msiMaximo} meses sin intereses` : 'Tarjeta, OXXO o Mercado Pago'}
                </span>
              </Opcion>
              <Opcion activa={c.modalidad === 'anticipo'} onClick={() => carrito.actualizar({ modalidad: 'anticipo' })} className="p-5">
                <span className="block text-[16px] font-semibold text-ink">Aparta con anticipo</span>
                <span className="mt-1 block text-[22px] font-semibold tabular-nums text-ink">{$(Math.min(CATALOGO.anticipo, pedido.total))}</span>
                <span className="mt-1 block text-[14px] text-neutral-600">
                  Y {$(Math.max(pedido.total - CATALOGO.anticipo, 0))} en sucursal, en tu primera sesión
                </span>
              </Opcion>
            </div>
          </Paso>

          <Paso n={regalos.length > 0 ? 5 : 4} titulo="Tus datos" detalle="Con tu celular te confirmamos la compra y agendamos tu primera sesión.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-[14px] font-semibold text-ink">Nombre completo</span>
                <input className={INPUT} value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" required />
              </label>
              <label className="block">
                <span className="text-[14px] font-semibold text-ink">Celular (10 dígitos)</span>
                <input className={INPUT} value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" autoComplete="tel-national" required />
              </label>
              <label className="block">
                <span className="text-[14px] font-semibold text-ink">Correo</span>
                <input className={INPUT} type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" required />
              </label>
              {/* Campo trampa para bots: invisible para personas. */}
              <label className="hidden" aria-hidden="true">
                Empresa
                <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
              </label>
            </div>
          </Paso>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Resumen pedido={pedido} modalidad={c.modalidad} />
          <label className="mt-5 flex items-start gap-3 text-[14px] text-neutral-700">
            <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
            <span>
              Acepto los{' '}
              <Link to="/terminos-y-condiciones" target="_blank" className="font-semibold text-ink underline underline-offset-4">
                términos y la política de devolución
              </Link>{' '}
              y el{' '}
              <Link to="/aviso-de-privacidad" target="_blank" className="font-semibold text-ink underline underline-offset-4">
                aviso de privacidad
              </Link>
              .
            </span>
          </label>
          {error && (
            <p role="alert" className="mt-4 rounded-btn bg-blush-50 px-4 py-3 text-[14px] font-semibold text-blush-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={enviando}
            className="mt-5 inline-flex min-h-13 w-full items-center justify-center rounded-btn bg-ink px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-blush-900 disabled:opacity-60"
          >
            {enviando ? 'Preparando tu pago…' : `Pagar ${$(pedido.cobrarHoy)} con Mercado Pago`}
          </button>
          <p className="mt-3 text-center text-[13px] text-neutral-600">
            El pago se hace en Mercado Pago. Cire no ve ni guarda los datos de tu tarjeta.
          </p>
        </aside>
      </form>
    </main>
  )
}
