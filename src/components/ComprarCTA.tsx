import { useNavigate } from 'react-router-dom'
import { carrito, producto, useTiendaVisible } from '../lib/tienda'

/*
 * "Comprar en línea" (dic/26). Agrega la zona al carrito y lleva a /comprar.
 * Mismo lenguaje de botón que WhatsAppCTA. No se pinta mientras la tienda
 * esté apagada (ver `TIENDA.activa` y la vista previa con `?tienda=1`), ni
 * para zonas sin precio cargado.
 */

type Variant = 'primary' | 'secondary' | 'link'

const BASE = 'inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-colors duration-200'

const VARIANTS: Record<Variant, string> = {
  primary: `${BASE} min-h-12 bg-ink px-6 py-3 text-[15px] text-white hover:bg-blush-900`,
  secondary: `${BASE} min-h-12 bg-ink px-6 py-3 text-[15px] text-white hover:bg-blush-900`,
  link: 'inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-magenta underline decoration-magenta/30 underline-offset-4 transition-colors hover:decoration-magenta',
}

function BolsaGlyph({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function ComprarCTA({
  slug,
  opcion,
  variant = 'link',
  className = '',
  children = 'Comprar',
}: {
  slug: string
  opcion?: string
  variant?: Variant
  className?: string
  children?: string
}) {
  const visible = useTiendaVisible()
  const navigate = useNavigate()
  const p = producto(slug)
  if (!visible || !p) return null

  return (
    <button
      type="button"
      onClick={() => {
        const mitad = opcion ?? p.opciones?.[0]?.slug
        carrito.agregar({ slug, ...(mitad ? { opcion: mitad } : {}) })
        navigate('/comprar')
      }}
      aria-label={`${children}: ${p.nombre}`}
      className={`${VARIANTS[variant]} ${className}`}
    >
      <BolsaGlyph className={variant === 'link' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
      {children}
    </button>
  )
}
