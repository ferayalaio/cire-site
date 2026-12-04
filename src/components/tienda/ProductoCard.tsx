import { Link } from 'react-router-dom'
import { CATALOGO } from '../../lib/tienda'
import type { ProductoTienda } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'
import { GRIS, dinero } from './estilo'

/*
 * Tarjeta de producto como la de una colección de Shopify (tema Dawn): foto,
 * etiqueta abajo a la izquierda, nombre y precio. Toda la tarjeta es el
 * enlace; se agrega al carrito desde la página del producto.
 */
export function ProductoCard({ p }: { p: ProductoTienda }) {
  return (
    <li className="group">
      <Link to={`/tienda/${p.slug}`} className="block">
        <div className="relative overflow-hidden">
          <FotoProducto
            slug={p.slug}
            nombre={p.nombre}
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {CATALOGO.regalo.activo && (
            <span className="absolute bottom-3 left-3 rounded-full bg-ink px-3 py-1 text-[12px] font-medium text-white">
              Zona de regalo
            </span>
          )}
        </div>
        <h3 className="mt-3.5 text-[15px] leading-snug text-[#121212] group-hover:underline group-hover:underline-offset-[3px]">
          {p.nombre}
        </h3>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[15px] tabular-nums">
          {p.tachado && <s className={GRIS}>{dinero(p.tachado)}</s>}
          <span className="text-[#121212]">{dinero(p.precio)} MXN</span>
        </p>
      </Link>
    </li>
  )
}
