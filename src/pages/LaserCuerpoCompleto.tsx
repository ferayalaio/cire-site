/*
 * /laser/cuerpo-completo: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { useEffect } from 'react'
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackViewContent } from '../lib/analytics'
import { FULL_BODY } from '../data/precios'

export function LaserCuerpoCompleto() {
  useDocumentMeta({
    title: 'Depilación láser cuerpo completo (Full Body)',
    description:
      'Depilación láser de cuerpo completo: todas las zonas en una sola sesión, el paquete con mejor precio por área. Sucursales en CDMX y Metepec.',
  })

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
