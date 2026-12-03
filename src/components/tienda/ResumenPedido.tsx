import { formatPrecio } from '../../data/precios'
import { CATALOGO } from '../../lib/tienda'
import type { ItemCarrito, Modalidad, Pedido } from '../../lib/tienda'
import { FotoProducto } from './FotoProducto'

/*
 * Resumen del pedido del checkout y de la confirmación, como la columna
 * derecha del checkout de Shopify: miniatura con su cantidad, nombre, precio
 * y los totales al final.
 */

const $ = (n: number) => formatPrecio(n) ?? ''

function Miniatura({ slug, opcion, nombre }: { slug: string; opcion?: string; nombre: string }) {
  return (
    <div className="relative w-16 shrink-0">
      <FotoProducto slug={slug} opcion={opcion} nombre={nombre} proporcion="1:1" sizes="64px" compacta className="rounded-btn ring-1 ring-linea" />
      <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-600 px-1 text-[11px] font-semibold text-white">
        1
      </span>
    </div>
  )
}

export function ResumenPedido({
  pedido,
  items,
  modalidad,
  onEditar,
}: {
  pedido: Pedido
  items: ItemCarrito[]
  modalidad: Modalidad
  onEditar?: () => void
}) {
  return (
    <div>
      <ul className="space-y-4">
        {pedido.lineas.map((l, i) => (
          <li key={l.slug + i} className="flex items-center gap-4">
            <Miniatura slug={l.slug} opcion={items[i]?.opcion} nombre={l.nombre} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">{l.nombre}</p>
              <p className="text-[13px] text-neutral-600">8 sesiones</p>
            </div>
            <span className="text-[14px] text-ink tabular-nums">{$(l.precio)}</span>
          </li>
        ))}
        {pedido.regalo && (
          <li className="flex items-center gap-4">
            <Miniatura slug={pedido.regalo.slug} nombre={pedido.regalo.nombre} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">{pedido.regalo.nombre}</p>
              <p className="text-[13px] font-semibold text-magenta">Zona de regalo</p>
            </div>
            <span className="text-right text-[14px] tabular-nums">
              <s className="block text-[12px] text-neutral-500">{$(pedido.regalo.valor)}</s>
              <span className="text-ink">Gratis</span>
            </span>
          </li>
        )}
      </ul>

      {onEditar && (
        <button
          type="button"
          onClick={onEditar}
          className="mt-4 min-h-10 text-[14px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
        >
          Editar carrito
        </button>
      )}

      <dl className="mt-5 space-y-2 text-[14px]">
        <div className="flex justify-between">
          <dt className="text-neutral-700">Subtotal · {pedido.lineas.length} {pedido.lineas.length === 1 ? 'zona' : 'zonas'}</dt>
          <dd className="text-ink tabular-nums">{$(pedido.total)}</dd>
        </div>
        {pedido.regalo && (
          <div className="flex justify-between">
            <dt className="text-neutral-700">Zona de regalo</dt>
            <dd className="text-ink">Gratis</dd>
          </div>
        )}
        {modalidad === 'anticipo' && (
          <div className="flex justify-between">
            <dt className="text-neutral-700">Pagas en sucursal</dt>
            <dd className="text-ink tabular-nums">{$(pedido.restante)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-2">
          <dt className="text-[17px] font-semibold text-ink">{modalidad === 'anticipo' ? 'Pagas hoy' : 'Total'}</dt>
          <dd className="text-ink tabular-nums">
            <span className="mr-1.5 text-[12px] text-neutral-600">MXN</span>
            <span className="text-[22px] font-semibold tracking-[-0.01em]">{$(pedido.cobrarHoy)}</span>
          </dd>
        </div>
        {modalidad === 'completo' && CATALOGO.msiMaximo > 1 && (
          <p className="text-[13px] text-neutral-600">Hasta {CATALOGO.msiMaximo} meses sin intereses con tarjetas participantes.</p>
        )}
      </dl>
    </div>
  )
}
