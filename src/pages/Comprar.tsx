import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogoCheckout } from '../components/tienda/LogoCheckout'
import { ResumenPedido } from '../components/tienda/ResumenPedido'
import { formatPrecio } from '../data/precios'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackInitiateCheckout } from '../lib/analytics'
import { getLastSucursal } from '../lib/sucursal-context'
import { CATALOGO, cajon, calcularPedido, carrito, guardarUltimaCompra, useCarrito } from '../lib/tienda'

/*
 * /comprar (dic/26): checkout al estilo Shopify. Sin menú ni pie (ver
 * Layout), formulario a la izquierda y resumen a la derecha; en celular el
 * resumen se pliega arriba. Al enviar, la API arma el cobro en Mercado Pago
 * con los precios del catálogo publicado, nunca con los de esta pantalla. Sin
 * credenciales responde en modo demostración y se pasa a la confirmación.
 */

const $ = (n: number) => formatPrecio(n) ?? ''

const INPUT =
  'block w-full rounded-btn border border-black/15 bg-white px-3.5 py-3 text-[16px] text-ink placeholder:text-neutral-500 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink'

function Seccion({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="text-[21px] text-ink">{titulo}</h2>
      {nota && <p className="mt-1 text-[14px] text-neutral-600">{nota}</p>}
      <div className="mt-3.5">{children}</div>
    </section>
  )
}

/** Lista de opciones apiladas en una caja, como los métodos de envío y pago de Shopify. */
function GrupoOpciones<T extends string>({
  nombre,
  valor,
  opciones,
  onCambio,
}: {
  nombre: string
  valor: T | null
  opciones: { valor: T; titulo: string; detalle?: string; derecha?: string; extra?: ReactNode }[]
  onCambio: (v: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={nombre} className="overflow-hidden rounded-card border border-black/15 bg-white">
      {opciones.map((o, i) => {
        const activa = valor === o.valor
        return (
          <div key={o.valor} className={i > 0 ? 'border-t border-black/10' : ''}>
            <button
              type="button"
              role="radio"
              aria-checked={activa}
              onClick={() => onCambio(o.valor)}
              className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors ${
                activa ? 'bg-rosa-satin ring-1 ring-ink ring-inset' : 'hover:bg-black/[0.02]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
                  activa ? 'border-ink bg-ink' : 'border-black/30 bg-white'
                }`}
              >
                {activa && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink">{o.titulo}</span>
                {o.detalle && <span className="block text-[13px] text-neutral-600">{o.detalle}</span>}
              </span>
              {o.derecha && <span className="text-[15px] font-semibold text-ink tabular-nums">{o.derecha}</span>}
            </button>
            {activa && o.extra}
          </div>
        )
      })}
    </div>
  )
}

function Chevron({ abierto }: { abierto: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" aria-hidden="true">
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Comprar() {
  useDocumentMeta({ title: 'Finalizar compra', description: 'Finaliza tu compra de depilación láser.', noindex: true })
  const navigate = useNavigate()
  const c = useCarrito()
  const sucursal = c.sucursal ?? getLastSucursal() ?? null
  const pedido = calcularPedido(c.items, c.modalidad, c.regalo)
  const enCarrito = new Set(c.items.map((i) => i.slug))
  const regalos = CATALOGO.regalo.activo ? CATALOGO.regalo.zonas.filter((z) => !enCarrito.has(z.slug)) : []

  const [correo, setCorreo] = useState('')
  const [promos, setPromos] = useState(false)
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [trampa, setTrampa] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resumenAbierto, setResumenAbierto] = useState(false)

  if (c.items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-6 py-10">
        <LogoCheckout />
        <h1 className="mt-16 text-[32px] text-ink">Tu carrito está vacío</h1>
        <Link to="/tienda" className="mt-8 inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
          Ver la tienda
        </Link>
      </main>
    )
  }

  const tel = telefono.replace(/\D/g, '')
  const faltante = !/^\S+@\S+\.\S+$/.test(correo.trim())
    ? 'Escribe un correo válido.'
    : nombre.trim().length < 3
      ? 'Escribe tu nombre completo.'
      : tel.length !== 10
        ? 'Tu celular debe tener 10 dígitos.'
        : !sucursal
          ? 'Elige tu sucursal.'
          : regalos.length > 0 && !pedido.regalo
            ? 'Elige tu zona de regalo.'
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
      promociones: promos,
      acepta,
      empresa: trampa,
    }
    const folioDev = () => `CIRE-DEV${Date.now().toString(36).slice(-4).toUpperCase()}`
    let respuesta: { url?: string; folio?: string; demo?: boolean; error?: string }
    try {
      const r = await fetch('/api/tienda/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(cuerpo),
      })
      // En `vite` (sin `vercel dev`) no hay API: se simula el modo demostración.
      respuesta = r.status === 404 && import.meta.env.DEV ? { demo: true, folio: folioDev() } : await r.json()
    } catch {
      respuesta = import.meta.env.DEV
        ? { demo: true, folio: folioDev() }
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
      items: c.items,
      sucursal,
      modalidad: c.modalidad,
      nombre: nombre.trim(),
      correo: correo.trim(),
      demo: Boolean(respuesta.demo),
    })
    trackInitiateCheckout({
      items: pedido.lineas.map((l) => ({ sku: l.slug, nombre: l.nombre, precio: l.precio })),
      valor: pedido.cobrarHoy,
      sucursal,
      modalidad: c.modalidad,
    })

    if (respuesta.url) window.location.assign(respuesta.url)
    else navigate(`/comprar/confirmacion?folio=${encodeURIComponent(respuesta.folio)}&demo=1`)
  }

  const aviso = (
    <div className="border-t border-black/10 bg-black/[0.02] px-4 py-5 text-center text-[13px] text-neutral-700">
      <svg viewBox="0 0 48 24" className="mx-auto mb-2 h-6 w-12 text-neutral-500" fill="none" aria-hidden="true">
        <rect x="1" y="3" width="30" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M1 8h30" stroke="currentColor" strokeWidth="1.5" />
        <path d="M36 12h10m0 0-3.5-3.5M46 12l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      Al hacer clic en "Pagar ahora" te llevamos a Mercado Pago para que completes tu pago de forma segura.
    </div>
  )

  const resumen = (
    <ResumenPedido pedido={pedido} items={c.items} modalidad={c.modalidad} onEditar={cajon.abrir} />
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      {/* Resumen plegable (celular) */}
      <div className="border-b border-linea bg-rosa-satin lg:hidden">
        <div className="mx-auto max-w-xl px-6 py-5">
          <LogoCheckout />
        </div>
        <button
          type="button"
          aria-expanded={resumenAbierto}
          onClick={() => setResumenAbierto((v) => !v)}
          className="mx-auto flex w-full max-w-xl items-center justify-between border-t border-linea px-6 py-4 text-left"
        >
          <span className="flex items-center gap-2 text-[14px] font-semibold text-ink">
            {resumenAbierto ? 'Ocultar resumen del pedido' : 'Mostrar resumen del pedido'}
            <Chevron abierto={resumenAbierto} />
          </span>
          <span className="text-[17px] font-semibold text-ink tabular-nums">{$(pedido.cobrarHoy)}</span>
        </button>
        {resumenAbierto && <div className="mx-auto max-w-xl px-6 pb-6">{resumen}</div>}
      </div>

      <form onSubmit={pagar} noValidate className="px-6 pb-16 lg:border-r lg:border-linea lg:px-12">
        <div className="mx-auto max-w-xl lg:mr-0 lg:ml-auto">
          <div className="hidden pt-10 lg:block">
            <LogoCheckout />
          </div>

          <Seccion titulo="Contacto">
            <label className="sr-only" htmlFor="correo">Correo</label>
            <input id="correo" className={INPUT} type="email" placeholder="Correo electrónico" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" />
            <label className="mt-3 flex items-center gap-2.5 text-[14px] text-neutral-700">
              <input type="checkbox" checked={promos} onChange={(e) => setPromos(e.target.checked)} className="h-[18px] w-[18px] accent-(--color-ink)" />
              Quiero recibir promociones y novedades por correo
            </label>
          </Seccion>

          <Seccion titulo="Tus datos" nota="Con tu celular te confirmamos la compra y agendamos tu primera sesión.">
            <div className="grid gap-3">
              <label className="sr-only" htmlFor="nombre">Nombre completo</label>
              <input id="nombre" className={INPUT} placeholder="Nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
              <label className="sr-only" htmlFor="celular">Celular a 10 dígitos</label>
              <input id="celular" className={INPUT} placeholder="Celular (10 dígitos)" value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" autoComplete="tel-national" />
              {/* Campo trampa para bots: invisible para personas. */}
              <input className="hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
            </div>
          </Seccion>

          <Seccion titulo="Sucursal" nota="Tu paquete queda para esta sucursal.">
            <GrupoOpciones
              nombre="Sucursal"
              valor={sucursal}
              opciones={CATALOGO.sucursales.map((s) => ({ valor: s.slug, titulo: s.nombre }))}
              onCambio={(v) => carrito.actualizar({ sucursal: v })}
            />
          </Seccion>

          {regalos.length > 0 && (
            <Seccion titulo="Tu zona de regalo" nota={CATALOGO.regalo.detalle}>
              <GrupoOpciones
                nombre="Zona de regalo"
                valor={pedido.regalo?.slug ?? null}
                opciones={regalos.map((z) => ({ valor: z.slug, titulo: z.nombre, detalle: `Valor ${$(z.valor)}`, derecha: 'Gratis' }))}
                onCambio={(v) => carrito.actualizar({ regalo: v })}
              />
            </Seccion>
          )}

          <Seccion titulo="Pago" nota="Todas las transacciones son seguras y están encriptadas.">
            <GrupoOpciones
              nombre="Forma de pago"
              valor={c.modalidad}
              opciones={[
                {
                  valor: 'completo',
                  titulo: 'Pago completo',
                  detalle: CATALOGO.msiMaximo > 1 ? `Tarjeta u OXXO · hasta ${CATALOGO.msiMaximo} meses sin intereses` : 'Tarjeta u OXXO',
                  derecha: $(pedido.total),
                  extra: aviso,
                },
                {
                  valor: 'anticipo',
                  titulo: 'Aparta con anticipo',
                  detalle: `Y ${$(Math.max(pedido.total - CATALOGO.anticipo, 0))} en sucursal, en tu primera sesión`,
                  derecha: $(Math.min(CATALOGO.anticipo, pedido.total)),
                  extra: aviso,
                },
              ]}
              onCambio={(v) => carrito.actualizar({ modalidad: v })}
            />
          </Seccion>

          <label className="mt-7 flex items-start gap-2.5 text-[14px] text-neutral-700">
            <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-(--color-ink)" />
            <span>
              Acepto los{' '}
              <Link to="/terminos-y-condiciones" target="_blank" className="text-ink underline underline-offset-4">términos y la política de devolución</Link>{' '}
              y el{' '}
              <Link to="/aviso-de-privacidad" target="_blank" className="text-ink underline underline-offset-4">aviso de privacidad</Link>.
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-5 rounded-btn border border-blush-600/30 bg-blush-50 px-4 py-3 text-[14px] font-semibold text-blush-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-btn bg-ink px-6 text-[17px] font-semibold text-white transition-colors hover:bg-blush-900 disabled:opacity-60"
          >
            {enviando ? 'Preparando tu pago…' : 'Pagar ahora'}
          </button>

          <nav aria-label="Políticas" className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-linea pt-5 text-[13px]">
            <Link to="/terminos-y-condiciones" className="text-ink underline underline-offset-4">Política de devolución</Link>
            <Link to="/aviso-de-privacidad" className="text-ink underline underline-offset-4">Aviso de privacidad</Link>
            <Link to="/terminos-y-condiciones" className="text-ink underline underline-offset-4">Términos de compra</Link>
          </nav>
        </div>
      </form>

      {/* Resumen fijo (escritorio) */}
      <aside className="hidden bg-rosa-satin lg:block">
        <div className="sticky top-0 max-w-md px-12 pt-24 pb-12">{resumen}</div>
      </aside>
    </div>
  )
}
