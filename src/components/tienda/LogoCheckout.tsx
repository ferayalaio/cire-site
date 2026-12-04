import { Link } from 'react-router-dom'
import { useReemplazo } from '../../content/medios'
import { LOGO_IMAGE } from '../../lib/constants'

/** Encabezado del checkout: solo la marca y la bolsa que regresa a la tienda, como en Shopify. */
export function LogoCheckout() {
  const logo = useReemplazo(LOGO_IMAGE, 'imagen', 'Logo') ?? LOGO_IMAGE
  return (
    <div className="flex items-center justify-between">
      <Link to="/tienda" className="flex items-center gap-2.5" aria-label="Cire Depilación, volver a la tienda">
        <img src={logo} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
        <span className="text-[19px] font-semibold tracking-[-0.01em] text-ink">Cire Depilación</span>
      </Link>
      <Link to="/tienda" aria-label="Volver a la tienda" className="flex h-11 w-11 items-center justify-center text-ink">
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" aria-hidden="true">
          <path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </Link>
    </div>
  )
}
