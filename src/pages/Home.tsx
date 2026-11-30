/*
 * Home. Su contenido son bloques editables desde /admin (ver
 * src/bloques/inicio.tsx para las secciones y src/bloques/paginas.ts para el
 * orden por defecto). Acá queda solo lo que no es visual: título y
 * descripción para Google, el JSON-LD del negocio y la revisión de precios.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useLocalBusinessJsonLd } from '../hooks/useJsonLd'
import { revisarCoherenciaZonas } from '../lib/precios'

export function Home() {
  useDocumentMeta({
    title: 'Depilación láser en CDMX y Metepec — Cire Depilación',
    description:
      'Depilación láser de diodo con punta de zafiro, cera y HIFU. 5 sucursales: Polanco, Del Valle, Coapa, Oriente y Metepec. Agenda tu evaluación por WhatsApp.',
  })

  /*
   * El LocalBusiness va solo en el home: es la página que describe al negocio
   * completo. El FAQPage lo pone el bloque de preguntas frecuentes, con
   * exactamente las preguntas visibles.
   */
  useLocalBusinessJsonLd()
  revisarCoherenciaZonas()

  return <RenderPagina ruta="/" />
}
