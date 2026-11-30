/*
 * /otros-servicios/post-operatorio: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function OtrosServiciosPostOperatorio() {
  useDocumentMeta({
    title: 'Masaje post operatorio y drenaje: precios',
    description:
      'Cire Sculpt Post Op: drenaje y acompañamiento en tu recuperación después de una cirugía estética. Precios por número de sesiones en CDMX y Metepec.',
  })

  return <RenderPagina ruta="/otros-servicios/post-operatorio" />
}
