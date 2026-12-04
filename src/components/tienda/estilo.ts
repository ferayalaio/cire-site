/*
 * Piezas visuales de la tienda, al estilo de Shopify (tema Dawn y checkout).
 * Neutros: texto #121212, secundario #707070, bordes #dedede, gris #f5f5f5.
 * El ciruela de Cire solo va en el botón principal.
 */

export const BTN_PRIMARIO =
  'inline-flex min-h-[52px] w-full items-center justify-center rounded-[5px] bg-ink px-6 text-[16px] font-semibold text-white transition-colors hover:bg-blush-900 disabled:opacity-60'

export const BTN_SECUNDARIO =
  'inline-flex min-h-[52px] w-full items-center justify-center rounded-[5px] border border-[#121212] bg-white px-6 text-[16px] font-semibold text-[#121212] transition-shadow hover:shadow-[inset_0_0_0_1px_#121212]'

export const ENLACE = 'text-[#121212] underline underline-offset-[3px] hover:decoration-2'

export const GRIS = 'text-[#707070]'

/** "$2,500.00": Shopify muestra centavos siempre. */
export function dinero(n: number): string {
  return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
