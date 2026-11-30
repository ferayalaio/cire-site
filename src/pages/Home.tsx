/*
 * Home. Su contenido son bloques editables desde /admin (ver
 * src/bloques/inicio.tsx para las secciones y src/bloques/paginas.tsx para el
 * orden por defecto). Acá queda solo lo que no es visual: el JSON-LD
 * del negocio y la revisión de precios. El título y la descripción para
 * Google están en paginas.tsx y se pueden editar desde /admin.
 */
import { RenderPagina } from '../bloques/RenderPagina'
import { useLocalBusinessJsonLd } from '../hooks/useJsonLd'
import { revisarCoherenciaZonas } from '../lib/precios'

export function Home() {
  /*
   * El LocalBusiness va solo en el home: es la página que describe al negocio
   * completo. El FAQPage lo pone el bloque de preguntas frecuentes, con
   * exactamente las preguntas visibles.
   */
  useLocalBusinessJsonLd()
  revisarCoherenciaZonas()

  return <RenderPagina ruta="/" />
}
