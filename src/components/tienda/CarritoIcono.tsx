import { cajon, useCarrito, useTiendaVisible } from '../../lib/tienda'

/** Bolsa del menú con el número de zonas en el carrito. Solo con la tienda visible. */
export function CarritoIcono() {
  const visible = useTiendaVisible()
  const { items } = useCarrito()
  if (!visible) return null
  const n = items.length
  return (
    <button
      type="button"
      onClick={cajon.abrir}
      aria-label={n > 0 ? `Abrir carrito, ${n} ${n === 1 ? 'zona' : 'zonas'}` : 'Abrir carrito'}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-btn text-ink transition-colors hover:bg-black/[0.04]"
    >
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" aria-hidden="true">
        <path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      {n > 0 && (
        <span className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-magenta px-1 text-[11px] font-semibold text-white tabular-nums">
          {n}
        </span>
      )}
    </button>
  )
}
