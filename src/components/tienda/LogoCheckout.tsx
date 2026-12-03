import { Link } from 'react-router-dom'
import { useReemplazo } from '../../content/medios'
import { cajon, useCarrito } from '../../lib/tienda'

const LOGO = '/hero/logo-160.webp'

/** Encabezado del checkout: solo el logo y la bolsa, sin menú. */
export function LogoCheckout() {
  const logo = useReemplazo(LOGO, 'imagen', 'Logo') ?? LOGO
  const { items } = useCarrito()
  return (
    <div className="flex items-center justify-between">
      <Link to="/tienda" className="flex items-center gap-3" aria-label="Volver a la tienda">
        <img src={logo} alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
        <span className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Cire Depilación</span>
      </Link>
      <button
        type="button"
        onClick={cajon.abrir}
        aria-label={`Ver carrito, ${items.length} ${items.length === 1 ? 'zona' : 'zonas'}`}
        className="flex h-11 w-11 items-center justify-center rounded-btn text-ink hover:bg-black/[0.04]"
      >
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" aria-hidden="true">
          <path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
