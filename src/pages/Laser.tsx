/*
 * Hub de láser. El encabezado y las secciones son bloques editables desde
 * /admin: ver src/bloques/paginas.tsx (orden y textos por defecto) y
 * src/bloques/internas.tsx (las secciones). Acá queda solo el título y la
 * descripción para Google.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function Laser() {
  useDocumentMeta({
    title: 'Depilación láser de diodo: zonas, bikini y Full Body',
    description:
      'Depilación láser de diodo con punta de zafiro y Protocolo Láser Expert 8®. Arma tu tratamiento por zona, por nivel de bikini o cuerpo completo.',
  })

  return <RenderPagina ruta="/laser" />
}
