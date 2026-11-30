/*
 * /hifu: el encabezado y las secciones son bloques editables desde /admin.
 * Orden y textos por defecto en src/bloques/paginas.tsx; las secciones en
 * src/bloques/internas.tsx y src/bloques/servicios.tsx. Acá queda solo lo que
 * no es visual: título y descripción para Google y la medición de la visita.
 */
import { useEffect } from 'react'
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackViewContent } from '../lib/analytics'

export function Hifu() {
  useDocumentMeta({
    title: 'HIFU 4D: lifting facial y corporal sin cirugía',
    description:
      'HIFU 4D para reafirmar y rejuvenecer rostro y cuerpo sin cirugía, desde las capas profundas de la piel. Protocolo, resultados y paquetes.',
  })

  useEffect(() => {
    trackViewContent({ nombre: 'Cire Lift Protocol — HIFU 4D', categoria: 'HIFU', sku: 'hifu' })
  }, [])

  return <RenderPagina ruta="/hifu" />
}
