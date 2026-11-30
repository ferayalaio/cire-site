/*
 * /otros-servicios/moldeo-corporal: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function OtrosServiciosMoldeoCorporal() {
  useDocumentMeta({
    title: 'Moldeo corporal: Cire-Na y Cire Body, precios',
    description:
      'Moldeo corporal con Moldeo Cire-Na y Cire Body: precios por número de sesiones. Sucursales en CDMX y Metepec, agenda por WhatsApp.',
  })

  return <RenderPagina ruta="/otros-servicios/moldeo-corporal" />
}
