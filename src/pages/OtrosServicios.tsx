/*
 * /otros-servicios: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { useEffect } from 'react'
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackViewContent } from '../lib/analytics'

export function OtrosServicios() {
  useDocumentMeta({
    title: 'Tratamientos corporales: moldeo, celulitis y post operatorio',
    description:
      'Moldeo corporal, tratamiento anticelulítico Cire Sculpt y masaje post operatorio con drenaje. Precios por número de sesiones en CDMX y Metepec.',
  })

  useEffect(() => {
    trackViewContent({ nombre: 'Otros servicios', categoria: 'Corporal', sku: 'otros-servicios' })
  }, [])

  return <RenderPagina ruta="/otros-servicios" />
}
