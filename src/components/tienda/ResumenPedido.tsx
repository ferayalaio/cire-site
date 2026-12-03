import type { ItemCarrito, Modalidad, Pedido } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'
import { GRIS, dinero } from './estilo'

/*
 * Resumen del pedido, como la columna derecha del checkout de Shopify:
 * miniatura con su cantidad, nombre, variante, precio y los totales.
 */

function Miniatura({ slug, opcion, nombre }: { slug: string; opcion?: string; nombre: string }) {
  return (
    <div className="relative w-16 shrink-0">
      <div className="overflow-hidden rounded-[8px] border border-black/10 bg-white">
        <FotoProducto slug={slug} opcion={opcion} nombre={nombre} proporcion="1:1" sizes="64px" compacta />
      </div>
      <span className="absolute -top-2 -right-2 flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-black/55 px-1.5 text-[12px] font-medium text-white">
        1
      </span>
    </div>
  )
}

export function ResumenPedido({ pedido, items, modalidad }: { pedido: Pedido; items: ItemCarrito[]; modalidad: Modalidad }) {
  const n = pedido.lineas.length + (pedido.regalo ? 1 : 0)
  return (
    <div className="text-[14px]">
      <ul className="space-y-4">
        {pedido.lineas.map((l, i) => {
          const nombreBase = l.nombre.replace(/\s*\(.*\)$/, '')
          const variante = l.nombre.match(/\((.*)\)$/)?.[1]
          return (
            <li key={l.slug + i} className="flex items-center gap-3.5">
              <Miniatura slug={l.slug} opcion={items[i]?.opcion} nombre={l.nombre} />
              <div className="min-w-0 flex-1">
                <p>{nombreBase}</p>
                <p className={`text-[12px] ${GRIS}`}>{variante ? `Mitad: ${variante} · ` : ''}8 sesiones</p>
              </div>
              <span className="tabular-nums">{dinero(l.precio)}</span>
            </li>
          )
        })}
        {pedido.regalo && (
          <li className="flex items-center gap-3.5">
            <Miniatura slug={pedido.regalo.slug} nombre={pedido.regalo.nombre} />
            <div className="min-w-0 flex-1">
              <p>{pedido.regalo.nombre}</p>
              <p className={`flex items-center gap-1 text-[12px] ${GRIS}`}>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M3 12V4h8l9 9-8 8-9-9Z" strokeLinejoin="round" />
                  <circle cx="7.5" cy="8" r="1" fill="currentColor" />
                </svg>
                ZONA DE REGALO
              </p>
            </div>
            <span className="text-right tabular-nums">
              <s className={`block text-[12px] ${GRIS}`}>{dinero(pedido.regalo.valor)}</s>
              Gratis
            </span>
          </li>
        )}
      </ul>

      <dl className="mt-6 space-y-2.5">
        <div className="flex justify-between">
          <dt>
            Subtotal · {n} {n === 1 ? 'artículo' : 'artículos'}
          </dt>
          <dd className="tabular-nums">{dinero(pedido.total)}</dd>
        </div>
        {pedido.regalo && (
          <div className="flex justify-between">
            <dt>Zona de regalo</dt>
            <dd>Gratis</dd>
          </div>
        )}
        {modalidad === 'anticipo' && (
          <div className="flex justify-between">
            <dt>Pagas en sucursal</dt>
            <dd className="tabular-nums">{dinero(pedido.restante)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-2">
          <dt className="text-[19px] font-semibold">{modalidad === 'anticipo' ? 'Pagas hoy' : 'Total'}</dt>
          <dd className="tabular-nums">
            <span className={`mr-2 text-[12px] ${GRIS}`}>MXN</span>
            <span className="text-[19px] font-semibold">{dinero(pedido.cobrarHoy)}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
