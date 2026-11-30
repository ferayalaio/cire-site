/*
 * Páginas armadas con bloques y su contenido por defecto (lo que se ve si el
 * cliente nunca la editó). Para pasar otra página al editor: describirla acá
 * con sus bloques y renderizarla con <RenderPagina ruta="…" />.
 */
import { BLOQUES, type TipoBloque } from './registro'
import type { DatosPagina } from './tipos'

export interface PaginaEditable {
  ruta: string
  nombre: string
  /** Bloques en orden, con sus valores por defecto. */
  bloques: TipoBloque[]
}

export const PAGINAS_EDITABLES: PaginaEditable[] = [
  {
    ruta: '/',
    nombre: 'Inicio',
    bloques: [
      'HeroInicio',
      'PreciosInicio',
      'ProtocoloInicio',
      'SesionInicio',
      'ResenasInicio',
      'OtrosInicio',
      'UbicacionesInicio',
      'PreguntasFrecuentes',
      'CierreInicio',
    ],
  },
]

/** Datos por defecto de una página: sus bloques con ids estables. */
export function paginaPorDefecto(ruta: string): DatosPagina {
  const pagina = PAGINAS_EDITABLES.find((p) => p.ruta === ruta)
  return {
    root: { props: {} },
    content: (pagina?.bloques ?? []).map((tipo, i) => ({
      type: tipo,
      props: { ...(structuredClone(BLOQUES[tipo].defecto) as Record<string, unknown>), id: `${tipo}-${i}` },
    })),
  }
}
