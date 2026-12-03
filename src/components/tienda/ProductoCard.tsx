import { Link } from 'react-router-dom'
import { formatPrecio } from '../../data/precios'
import { CATALOGO, cajon, carrito } from '../../lib/tienda'
import type { ProductoTienda } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'

/*
 * Tarjeta del catálogo (/tienda), al estilo de una colección de Shopify:
 * foto, nombre, precio con tachado y "Agregar" sin salir de la página (abre
 * el carrito lateral). Toda la tarjeta lleva a la página del producto.
 */
export function ProductoCard({ p }: { p: ProductoTienda }) {
  const regalo = CATALOGO.regalo.activo
  return (
    <li className="group relative flex flex-col">
      <FotoProducto
        slug={p.slug}
        nombre={p.nombre}
        sizes="(min-width: 1024px) 25vw, 50vw"
        className="rounded-card"
      />
      {regalo && (
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-magenta ring-1 ring-magenta/15">
          + zona de regalo
        </span>
      )}
      <h3 className="mt-3 text-[16px] font-semibold text-ink" style={{ fontFamily: 'var(--font-sans)' }}>
        <Link to={`/tienda/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
          {p.nombre}
        </Link>
      </h3>
      <p className="text-[14px] text-neutral-600">{p.sesiones} sesiones</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="text-[17px] font-semibold text-ink">{formatPrecio(p.precio)}</span>
        {p.tachado && <s className="text-[14px] text-neutral-500">{formatPrecio(p.tachado)}</s>}
      </p>
      {/* `relative z-10`: queda por encima del enlace que cubre la tarjeta. */}
      <button
        type="button"
        onClick={() => {
          carrito.agregar({ slug: p.slug, ...(p.opciones ? { opcion: p.opciones[0].slug } : {}) })
          cajon.abrir()
        }}
        className="relative z-10 mt-3 min-h-11 rounded-btn border border-ink/20 bg-white px-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink"
        aria-label={`Agregar ${p.nombre} al carrito`}
      >
        Agregar al carrito
      </button>
    </li>
  )
}
