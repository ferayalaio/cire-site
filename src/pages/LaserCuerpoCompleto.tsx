/*
 * /laser/cuerpo-completo: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: la medición de la visita (el título y la descripción para
 * Google también están en paginas.tsx).
 */
import { useEffect } from 'react'
import { RenderPagina } from '../bloques/RenderPagina'
import { trackViewContent } from '../lib/analytics'
import { FULL_BODY } from '../data/precios'

export function LaserCuerpoCompleto() {
  useEffect(() => {
    trackViewContent({
      nombre: FULL_BODY.nombre,
      categoria: 'Depilacion Laser',
      sku: FULL_BODY.slug,
      valor: FULL_BODY.precioPaquete ?? undefined,
    })
  }, [])

  return <RenderPagina ruta="/laser/cuerpo-completo" />
}
