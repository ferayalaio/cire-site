/*
 * Hub de láser. El encabezado y las secciones son bloques editables desde
 * /admin: ver src/bloques/paginas.tsx (orden y textos por defecto) y
 * src/bloques/internas.tsx (las secciones). El título y la descripción para Google
 * también están en paginas.tsx.
 */
import { RenderPagina } from '../bloques/RenderPagina'

export function Laser() {
  return <RenderPagina ruta="/laser" />
}
