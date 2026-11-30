/*
 * /laser/bikini: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function LaserBikini() {
  useDocumentMeta({
    title: 'Depilación láser de bikini y brazilian: 4 niveles',
    description:
      'Depilación láser de bikini en 4 niveles: básico, sexy, french y brazilian. Qué cubre cada uno y precio del paquete. CDMX y Metepec.',
  })

  return <RenderPagina ruta="/laser/bikini" />
}
