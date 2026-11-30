/*
 * /cera: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { useEffect } from 'react'
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackViewContent } from '../lib/analytics'

export function Cera() {
  useDocumentMeta({
    title: 'Depilación con cera en CDMX y Metepec',
    description:
      'Depilación con cera italiana con resultado inmediato, para quien no es candidata a láser. Precios por zona en sucursales de CDMX y Metepec.',
  })

  useEffect(() => {
    trackViewContent({ nombre: 'Depilación con cera', categoria: 'Depilacion con Cera', sku: 'cera' })
  }, [])

  return <RenderPagina ruta="/cera" />
}
