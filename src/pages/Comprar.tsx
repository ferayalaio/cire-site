import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogoCheckout } from '../components/tienda/LogoCheckout'
import { ResumenPedido } from '../components/tienda/ResumenPedido'
import { BTN_PRIMARIO, GRIS, dinero } from '../components/tienda/estilo'
import { SUCURSALES } from '../data/sucursales'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackInitiateCheckout } from '../lib/analytics'
import { getLastSucursal } from '../lib/sucursal-context'
import { CATALOGO, calcularPedido, carrito, guardarUltimaCompra, useCarrito } from '../lib/tienda'
import type { DatosAgenda } from '../lib/tienda'

/*
 * /comprar (dic/26): checkout como el de Shopify. Sin menú ni pie (ver
 * Layout), formulario a la izquierda en blanco y resumen a la derecha en
 * gris; en celular el resumen se pliega arriba. Al enviar, la API arma el
 * cobro en Mercado Pago con los precios del catálogo publicado, nunca con los
 * de esta pantalla. Sin credenciales responde en modo demostración.
 */

/** Campo con etiqueta flotante, el sello del checkout de Shopify. */
function Campo({
  id,
  etiqueta,
  valor,
  onCambio,
  tipo = 'text',
  ...resto
}: {
  id: string
  etiqueta: string
  valor: string
  onCambio: (v: string) => void
  tipo?: string
  autoComplete?: string
  inputMode?: 'tel' | 'email' | 'text'
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type={tipo}
        value={valor}
        placeholder=" "
        onChange={(e) => onCambio(e.target.value)}
        className="peer h-[52px] w-full rounded-[5px] border border-[#dedede] bg-white px-3 pt-4 text-[14px] text-[#121212] focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
        {...resto}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-[17px] left-3 text-[14px] text-[#707070] transition-all peer-focus:top-2 peer-focus:text-[12px] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[12px]"
      >
        {etiqueta}
      </label>
    </div>
  )
}

function Seccion({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-[21px] font-semibold">{titulo}</h2>
      {nota && <p className={`mt-1 text-[14px] ${GRIS}`}>{nota}</p>}
      <div className="mt-3.5">{children}</div>
    </section>
  )
}

interface Opcion<T> {
  valor: T
  titulo: string
  detalle?: string
  derecha?: ReactNode
  extra?: ReactNode
}

/** Opciones apiladas en una caja, como los métodos de entrega y de pago de Shopify. */
function Opciones<T extends string>({ nombre, valor, opciones, onCambio }: { nombre: string; valor: T | null; opciones: Opcion<T>[]; onCambio: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={nombre} className="overflow-hidden rounded-[5px] border border-[#dedede]">
      {opciones.map((o, i) => {
        const activa = valor === o.valor
        return (
          <div key={o.valor} className={i > 0 ? 'border-t border-[#dedede]' : ''}>
            <button
              type="button"
              role="radio"
              aria-checked={activa}
              onClick={() => onCambio(o.valor)}
              className={`flex w-full items-center gap-3 px-4 py-4 text-left text-[14px] ${activa ? 'bg-[#f7f1f5] shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'bg-white'}`}
            >
              <span
                aria-hidden="true"
                className={`h-[18px] w-[18px] shrink-0 rounded-full ${activa ? 'border-[6px] border-ink bg-white' : 'border border-[#dedede] bg-white'}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block">{o.titulo}</span>
                {o.detalle && <span className={`block text-[13px] ${GRIS}`}>{o.detalle}</span>}
              </span>
              {o.derecha && <span className="shrink-0 text-[14px] font-semibold tabular-nums">{o.derecha}</span>}
            </button>
            {activa && o.extra}
          </div>
        )
      })}
    </div>
  )
}

/** Logos de medios de pago, como las insignias del checkout de Shopify. */
function Insignias() {
  const base = 'flex h-[21px] items-center rounded-[3px] border border-[#dedede] px-1.5 text-[9px] font-bold tracking-tight'
  return (
    <span className="flex gap-1" aria-label="Visa, Mastercard, American Express y OXXO">
      <span className={`${base} bg-white text-[#1a1f71] italic`}>VISA</span>
      <span className={`${base} gap-0 bg-white`} aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[#eb001b]" />
        <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-[#f79e1b]/90" />
      </span>
      <span className={`${base} border-[#1f72cd] bg-[#1f72cd] text-white`}>AMEX</span>
      <span className={`${base} border-[#e3001b] bg-[#e3001b] text-[#ffd400]`}>OXXO</span>
    </span>
  )
}

function Chevron({ abierto }: { abierto: boolean }) {
  return (
    <svg viewBox="0 0 10 6" className={`h-[6px] w-[10px] transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden="true">
      <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function Comprar() {
  useDocumentMeta({ title: 'Pagar pedido', description: 'Finaliza tu compra de depilación láser.', noindex: true })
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
      <div className="shop min-h-screen bg-white">
        <div className="mx-auto max-w-xl px-5 py-6">
          <LogoCheckout />
          <h1 className="mt-16 text-[28px] font-semibold">Tu carrito está vacío</h1>
          <Link to="/tienda" className={`${BTN_PRIMARIO} mt-8 !w-auto`}>
            Seguir comprando
          </Link>
        </div>
      </div>
    )
  }

  const tel = telefono.replace(/\D/g, '')
  const faltante = !/^\S+@\S+\.\S+$/.test(correo.trim())
    ? 'Ingresa un correo electrónico válido.'
    : nombre.trim().length < 3
      ? 'Ingresa tu nombre completo.'
      : tel.length !== 10
        ? 'Ingresa un celular de 10 dígitos.'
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
    let respuesta: { url?: string; folio?: string; demo?: boolean; error?: string; agenda?: DatosAgenda }
    try {
      const r = await fetch('/api/tienda/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(cuerpo),
      })
      // En `vite` (sin `vercel dev`) no hay API: se simula el modo demostración.
      respuesta = r.status === 404 && import.meta.env.DEV ? { demo: true, folio: folioDev() } : await r.json()
    } catch {
      respuesta = import.meta.env.DEV ? { demo: true, folio: folioDev() } : { error: 'No pudimos conectar. Revisa tu internet e intenta de nuevo.' }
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
      telefono: tel,
      demo: Boolean(respuesta.demo),
      ...(respuesta.agenda ? { agenda: respuesta.agenda } : {}),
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

  const resumen = <ResumenPedido pedido={pedido} items={c.items} modalidad={c.modalidad} />

  return (
    <div className="shop min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Celular: encabezado y resumen plegable */}
      <div className="lg:hidden">
        <div className="border-b border-[#dedede] px-5 py-4">
          <LogoCheckout />
        </div>
        <div className="border-b border-[#dedede] bg-[#f5f5f5]">
          <button
            type="button"
            aria-expanded={resumenAbierto}
            onClick={() => setResumenAbierto((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <span className="flex items-center gap-2 text-[14px] text-ink">
              {resumenAbierto ? 'Ocultar resumen del pedido' : 'Resumen del pedido'}
              <Chevron abierto={resumenAbierto} />
            </span>
            <span className="text-[18px] font-semibold tabular-nums">{dinero(pedido.cobrarHoy)}</span>
          </button>
          {resumenAbierto && <div className="px-5 pb-6">{resumen}</div>}
        </div>
      </div>

      <form onSubmit={pagar} noValidate className="px-5 pb-12 lg:border-r lg:border-[#dedede] lg:px-[38px]">
        <div className="mx-auto max-w-[540px] lg:mr-0 lg:ml-auto">
          <div className="hidden pt-9 pb-2 lg:block">
            <LogoCheckout />
          </div>

          <Seccion titulo="Contacto">
            <Campo id="correo" etiqueta="Correo electrónico" valor={correo} onCambio={setCorreo} tipo="email" autoComplete="email" inputMode="email" />
            <label className="mt-3 flex items-center gap-2.5 text-[14px]">
              <input type="checkbox" checked={promos} onChange={(e) => setPromos(e.target.checked)} className="h-[18px] w-[18px] rounded-[4px] accent-(--color-ink)" />
              Enviarme novedades y ofertas por correo electrónico
            </label>
          </Seccion>

          <Seccion titulo="Tus datos">
            <div className="grid gap-3">
              <Campo id="nombre" etiqueta="Nombre completo" valor={nombre} onCambio={setNombre} autoComplete="name" />
              <Campo id="celular" etiqueta="Celular (10 dígitos)" valor={telefono} onCambio={setTelefono} tipo="tel" autoComplete="tel-national" inputMode="tel" />
              <p className={`text-[12px] ${GRIS}`}>Te escribimos a este número para agendar tu primera sesión.</p>
              {/* Campo trampa para bots: invisible para personas. */}
              <input className="hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
            </div>
          </Seccion>

          <Seccion titulo="Sucursal" nota="Tu paquete queda para la sucursal que elijas.">
            <Opciones
              nombre="Sucursal"
              valor={sucursal}
              opciones={SUCURSALES.map((s) => ({ valor: s.slug, titulo: s.nombre, detalle: s.direccion }))}
              onCambio={(v) => carrito.actualizar({ sucursal: v })}
            />
          </Seccion>

          {regalos.length > 0 && (
            <Seccion titulo="Zona de regalo" nota={CATALOGO.regalo.detalle}>
              <Opciones
                nombre="Zona de regalo"
                valor={pedido.regalo?.slug ?? null}
                opciones={regalos.map((z) => ({
                  valor: z.slug,
                  titulo: z.nombre,
                  derecha: (
                    <>
                      <s className={`mr-2 font-normal ${GRIS}`}>{dinero(z.valor)}</s>Gratis
                    </>
                  ),
                }))}
                onCambio={(v) => carrito.actualizar({ regalo: v })}
              />
            </Seccion>
          )}

          {CATALOGO.permitirAnticipo && (
          <Seccion titulo="¿Cuánto quieres pagar hoy?">
            <Opciones
              nombre="Monto a pagar hoy"
              valor={c.modalidad}
              opciones={[
                {
                  valor: 'completo',
                  titulo: 'Pago completo',
                  detalle: CATALOGO.msiMaximo > 1 ? `Hasta ${CATALOGO.msiMaximo} meses sin intereses con tarjeta de crédito` : undefined,
                  derecha: dinero(pedido.total),
                },
                {
                  valor: 'anticipo',
                  titulo: 'Anticipo para apartar',
                  detalle: `Pagas ${dinero(Math.max(pedido.total - CATALOGO.anticipo, 0))} en sucursal, en tu primera sesión`,
                  derecha: dinero(Math.min(CATALOGO.anticipo, pedido.total)),
                },
              ]}
              onCambio={(v) => carrito.actualizar({ modalidad: v })}
            />
          </Seccion>
          )}

          <Seccion titulo="Pago" nota="Todas las transacciones son seguras y están encriptadas.">
            <Opciones
              nombre="Método de pago"
              valor="mercadopago"
              opciones={[
                {
                  valor: 'mercadopago',
                  titulo: 'Mercado Pago',
                  detalle: CATALOGO.msiMaximo > 1 ? `Hasta ${CATALOGO.msiMaximo} meses sin intereses con tarjeta de crédito` : undefined,
                  derecha: <Insignias />,
                  extra: (
                    <div className="border-t border-[#dedede] bg-[#f5f5f5] px-6 py-6 text-center text-[14px]">
                      <svg viewBox="0 0 252 126" className="mx-auto mb-3 h-[56px] w-[112px] text-[#707070]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="2" y="2" width="168" height="122" rx="6" />
                        <path d="M2 30h168M30 2v28" />
                        <circle cx="16" cy="16" r="3" />
                        <path d="M180 63h70m0 0-14-14m14 14-14 14" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Después de hacer clic en "Pagar ahora", se te redirigirá a Mercado Pago para completar tu compra de forma segura.
                    </div>
                  ),
                },
              ]}
              onCambio={() => {}}
            />
          </Seccion>

          <label className="mt-6 flex items-start gap-2.5 text-[14px]">
            <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-(--color-ink)" />
            <span>
              Acepto los{' '}
              <Link to="/terminos-y-condiciones" target="_blank" className="text-ink underline underline-offset-2">
                términos de compra y la política de reembolso
              </Link>
              .
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-5 flex items-start gap-2 text-[14px] text-[#dd1d1d]">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5.5M12 16.5h.01" strokeLinecap="round" />
              </svg>
              {error}
            </p>
          )}

          <button type="submit" disabled={enviando} className={`${BTN_PRIMARIO} mt-6 min-h-[58px] text-[19px]`}>
            {enviando ? 'Procesando…' : 'Pagar ahora'}
          </button>

          <nav aria-label="Políticas" className="mt-10 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#dedede] pt-4 text-[12px]">
            <Link to="/terminos-y-condiciones" className="text-ink underline underline-offset-2">Política de reembolso</Link>
            <Link to="/aviso-de-privacidad" className="text-ink underline underline-offset-2">Política de privacidad</Link>
            <Link to="/terminos-y-condiciones" className="text-ink underline underline-offset-2">Términos del servicio</Link>
          </nav>
        </div>
      </form>

      {/* Escritorio: resumen fijo */}
      <aside className="hidden bg-[#f5f5f5] lg:block">
        <div className="sticky top-0 max-w-[440px] px-[38px] pt-[110px] pb-10">{resumen}</div>
      </aside>
    </div>
  )
}
