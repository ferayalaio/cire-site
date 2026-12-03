import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { formatPrecio } from '../../data/precios'
import { CATALOGO, cajon, calcularPedido, carrito, producto, useCajonAbierto, useCarrito } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'

/*
 * Carrito lateral (dic/26), el patrón de las tiendas de Shopify: al agregar
 * una zona se abre desde la derecha sin sacar a la clienta de la página. Aquí
 * mismo elige su zona de regalo, que es el gancho de la promo.
 */

const EASE = [0.22, 1, 0.36, 1] as const
const $ = (n: number) => formatPrecio(n) ?? ''

export function CarritoCajon() {
  const abierto = useCajonAbierto()
  const c = useCarrito()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const reducir = useReducedMotion()
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const pedido = calcularPedido(c.items, c.modalidad, c.regalo)
  const enCarrito = new Set(c.items.map((i) => i.slug))
  const regalos = CATALOGO.regalo.activo ? CATALOGO.regalo.zonas.filter((z) => !enCarrito.has(z.slug)) : []

  // Cambiar de página cierra el carrito.
  useEffect(() => cajon.cerrar(), [pathname])

  useEffect(() => {
    if (!abierto) return
    document.body.classList.add('menu-open')
    cerrarRef.current?.focus()
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && cajon.cerrar()
    window.addEventListener('keydown', alTeclear)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', alTeclear)
    }
  }, [abierto])

  const duracion = reducir ? 0 : 0.35

  return (
    <AnimatePresence>
      {abierto && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="carrito-titulo">
          <motion.div
            aria-hidden="true"
            onClick={cajon.cerrar}
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duracion, ease: EASE }}
          />
          <motion.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col bg-paper shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.35)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: duracion, ease: EASE }}
          >
            <header className="flex items-center justify-between border-b border-linea px-6 py-4">
              <h2 id="carrito-titulo" className="text-[22px] text-ink">
                Tu carrito{c.items.length > 0 && <span className="text-neutral-500"> ({c.items.length})</span>}
              </h2>
              <button
                ref={cerrarRef}
                type="button"
                onClick={cajon.cerrar}
                aria-label="Cerrar carrito"
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-btn hover:bg-black/[0.04]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-ink" fill="none" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {c.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <p className="text-[17px] text-neutral-700">Tu carrito está vacío.</p>
                <Link to="/tienda" className="inline-flex min-h-12 items-center rounded-btn bg-ink px-6 text-[15px] font-semibold text-white hover:bg-blush-900">
                  Ver la tienda
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6">
                  {regalos.length > 0 && (
                    <div className="mt-5 rounded-card bg-rosa-promo/60 p-4">
                      {pedido.regalo ? (
                        <p className="text-[14px] text-ink">
                          <span className="font-semibold">Tu regalo: {pedido.regalo.nombre}</span>{' '}
                          <s className="text-neutral-600">{$(pedido.regalo.valor)}</s> <span className="font-semibold text-magenta">$0</span>
                        </p>
                      ) : (
                        <p className="text-[14px] font-semibold text-ink">{CATALOGO.regalo.titulo}. Elige cuál:</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Zona de regalo">
                        {regalos.map((z) => {
                          const activa = pedido.regalo?.slug === z.slug
                          return (
                            <button
                              key={z.slug}
                              type="button"
                              role="radio"
                              aria-checked={activa}
                              onClick={() => carrito.actualizar({ regalo: z.slug })}
                              className={`min-h-9 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                                activa ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/15 hover:ring-ink/40'
                              }`}
                            >
                              {z.nombre}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <ul className="divide-y divide-linea">
                    {c.items.map((item, i) => {
                      const p = producto(item.slug)
                      const linea = pedido.lineas[i]
                      if (!p || !linea) return null
                      return (
                        <li key={item.slug + (item.opcion ?? '')} className="flex gap-4 py-5">
                          <Link to={`/tienda/${p.slug}`} className="w-20 shrink-0">
                            <FotoProducto slug={p.slug} opcion={item.opcion} nombre={p.nombre} proporcion="1:1" sizes="80px" className="rounded-btn" compacta />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex justify-between gap-3">
                              <Link to={`/tienda/${p.slug}`} className="text-[15px] font-semibold text-ink hover:underline hover:underline-offset-4">
                                {linea.nombre}
                              </Link>
                              <span className="text-[15px] font-semibold text-ink tabular-nums">{$(linea.precio)}</span>
                            </div>
                            <p className="text-[13px] text-neutral-600">{p.sesiones} sesiones · láser diodo</p>
                            <button
                              type="button"
                              onClick={() => carrito.quitar(i)}
                              className="mt-auto self-start pt-2 text-[13px] text-neutral-600 underline underline-offset-4 hover:text-ink"
                            >
                              Quitar
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <footer className="border-t border-linea px-6 pt-4 pb-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[15px] font-semibold text-ink">Subtotal</span>
                    <span className="text-[20px] font-semibold text-ink tabular-nums">{$(pedido.total)} MXN</span>
                  </div>
                  <p className="mt-1 text-[13px] text-neutral-600">
                    Sucursal y forma de pago se eligen al finalizar.
                    {CATALOGO.msiMaximo > 1 && ` Hasta ${CATALOGO.msiMaximo} meses sin intereses.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      cajon.cerrar()
                      navigate('/comprar')
                    }}
                    className="mt-4 inline-flex min-h-13 w-full items-center justify-center rounded-btn bg-ink px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-blush-900"
                  >
                    Finalizar compra
                  </button>
                  <button
                    type="button"
                    onClick={cajon.cerrar}
                    className="mt-2 min-h-11 w-full text-[14px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
                  >
                    Seguir comprando
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
