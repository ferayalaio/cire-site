/*
 * /otros-servicios/moldeo-corporal: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: la medición de la visita (el título y la descripción para
 * Google también están en paginas.tsx).
 */
import { RenderPagina } from '../bloques/RenderPagina'

export function OtrosServiciosMoldeoCorporal() {
  return <RenderPagina ruta="/otros-servicios/moldeo-corporal" />
}
