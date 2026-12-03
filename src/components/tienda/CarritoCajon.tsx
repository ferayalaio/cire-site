import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CATALOGO, cajon, calcularPedido, carrito, producto, useCajonAbierto, useCarrito } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'
import { BTN_PRIMARIO, ENLACE, GRIS, dinero } from './estilo'

/*
 * Carrito lateral, como el del tema Dawn de Shopify: encabezado, tabla de
 * PRODUCTO / TOTAL, total estimado y "Pagar pedido". La zona de regalo se
 * elige aquí con un selector, como una opción más del carrito.
 */

const EASE = [0.22, 1, 0.36, 1] as const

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

  const duracion = reducir ? 0 : 0.3

  return (
    <AnimatePresence>
      {abierto && (
        <div className="shop fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="carrito-titulo">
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
            className="absolute inset-y-0 right-0 flex w-full max-w-[400px] flex-col bg-white"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: duracion, ease: EASE }}
          >
            <header className="flex items-center justify-between px-6 pt-5 pb-3">
              <h2 id="carrito-titulo" className="text-[22px] font-normal">
                Tu carrito
              </h2>
              <button
                ref={cerrarRef}
                type="button"
                onClick={cajon.cerrar}
                aria-label="Cerrar carrito"
                className="-mr-2 flex h-11 w-11 items-center justify-center hover:scale-110"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {c.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
                <p className="text-[22px]">Tu carrito está vacío</p>
                <Link to="/tienda" className={`${BTN_PRIMARIO} !w-auto`} onClick={cajon.cerrar}>
                  Seguir comprando
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6">
                  <div className={`flex justify-between border-b border-[#dedede] pb-2.5 text-[11px] tracking-[0.1em] uppercase ${GRIS}`}>
                    <span>Producto</span>
                    <span>Total</span>
                  </div>
                  <ul>
                    {c.items.map((item, i) => {
                      const p = producto(item.slug)
                      const linea = pedido.lineas[i]
                      if (!p || !linea) return null
                      const mitad = p.opciones?.find((o) => o.slug === item.opcion)
                      return (
                        <li key={item.slug + (item.opcion ?? '')} className="flex gap-4 py-5">
                          <Link to={`/tienda/${p.slug}`} className="w-[88px] shrink-0">
                            <FotoProducto slug={p.slug} opcion={item.opcion} nombre={p.nombre} proporcion="1:1" sizes="88px" compacta />
                          </Link>
                          <div className="min-w-0 flex-1 text-[14px]">
                            <Link to={`/tienda/${p.slug}`} className="hover:underline hover:underline-offset-[3px]">
                              {p.nombre}
                            </Link>
                            <p className={`mt-1 ${GRIS}`}>{dinero(p.precio)}</p>
                            {mitad && <p className={`mt-0.5 ${GRIS}`}>Mitad: {mitad.nombre}</p>}
                            <button
                              type="button"
                              onClick={() => carrito.quitar(i)}
                              aria-label={`Quitar ${linea.nombre}`}
                              className="mt-2.5 -ml-2 flex h-9 w-9 items-center justify-center text-[#121212]/70 hover:text-[#121212]"
                            >
                              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                          </div>
                          <span className="text-[14px] tabular-nums">{dinero(linea.precio)}</span>
                        </li>
                      )
                    })}
                  </ul>

                  {regalos.length > 0 && (
                    <div className="border-t border-[#dedede] py-5">
                      <label htmlFor="regalo-carrito" className="flex items-center gap-2 text-[14px]">
                        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                          <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1Zm0 0c1.5-3 5-3 5-1s-3 1-5 1Z" strokeLinejoin="round" />
                        </svg>
                        Elige tu zona de regalo
                      </label>
                      <div className="relative mt-2">
                        <select
                          id="regalo-carrito"
                          value={pedido.regalo?.slug ?? ''}
                          onChange={(e) => carrito.actualizar({ regalo: e.target.value || null })}
                          className="h-11 w-full cursor-pointer appearance-none rounded-[4px] border border-[#121212]/55 bg-white px-3 text-[14px] hover:border-[#121212] focus:border-[#121212] focus:outline-none"
                        >
                          <option value="">Selecciona una zona</option>
                          {regalos.map((z) => (
                            <option key={z.slug} value={z.slug}>
                              {z.nombre} (valor {dinero(z.valor)})
                            </option>
                          ))}
                        </select>
                        <svg viewBox="0 0 10 6" className="pointer-events-none absolute top-1/2 right-3 h-[6px] w-[10px] -translate-y-1/2" aria-hidden="true">
                          <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>

                <footer className="border-t border-[#dedede] px-6 pt-5 pb-6">
                  <div className="flex items-baseline justify-between text-[16px]">
                    <span>Total estimado</span>
                    <span className="tabular-nums">{dinero(pedido.total)} MXN</span>
                  </div>
                  <p className={`mt-2 text-[13px] ${GRIS}`}>Impuestos incluidos. La sucursal y la forma de pago se eligen al pagar.</p>
                  <button
                    type="button"
                    onClick={() => {
                      cajon.cerrar()
                      navigate('/comprar')
                    }}
                    className={`${BTN_PRIMARIO} mt-4`}
                  >
                    Pagar pedido
                  </button>
                  <button type="button" onClick={cajon.cerrar} className={`mt-3 w-full text-center text-[14px] ${ENLACE}`}>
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
