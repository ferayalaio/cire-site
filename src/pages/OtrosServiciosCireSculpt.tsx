/*
 * /otros-servicios/cire-sculpt-anticelulitico: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function OtrosServiciosCireSculpt() {
  useDocumentMeta({
    title: 'Tratamiento anticelulítico Cire Sculpt: precios',
    description:
      'Cire Sculpt, tratamiento anticelulítico: precios por número de sesiones. Sucursales en CDMX y Metepec, agenda tu cita por WhatsApp.',
  })

  return <RenderPagina ruta="/otros-servicios/cire-sculpt-anticelulitico" />
}
