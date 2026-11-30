/*
 * Pinta una página armada con bloques en el sitio público. No usa Puck (el
 * editor vive solo en /admin): recorre los bloques guardados y llama al
 * componente de cada uno. Así el sitio no carga ni un byte del editor y el
 * prerender sigue generando HTML completo para Google.
 *
 * Los campos que falten en lo guardado (un bloque publicado antes de que
 * existiera un campo nuevo) toman su valor por defecto. Un tipo de bloque
 * desconocido se ignora en lugar de romper la página.
 */
import { createElement, Fragment } from 'react'
import { paginasPublicadas } from '../content/editable'
import { MarcoPagina } from './MarcoPagina'
import { paginaPorDefecto } from './paginas'
import { BLOQUES, esTipoBloque } from './registro'
import type { DatosPagina } from './tipos'

export function RenderBloques({ datos }: { datos: DatosPagina }) {
  return createElement(
    Fragment,
    null,
    ...datos.content.map((bloque) => {
      if (!esTipoBloque(bloque.type)) return null
      const def = BLOQUES[bloque.type]
      const props = { ...def.defecto, ...bloque.props }
      return createElement(def.render as (p: typeof props) => React.ReactNode, { ...props, key: bloque.props.id })
    }),
  )
}

export function RenderPagina({ ruta }: { ruta: string }) {
  const datos = paginasPublicadas()[ruta] ?? paginaPorDefecto(ruta)
  const raiz = (datos.root?.props ?? {}) as { titulo?: string; intro?: string }
  return (
    <MarcoPagina ruta={ruta} titulo={raiz.titulo} intro={raiz.intro}>
      <RenderBloques datos={datos} />
    </MarcoPagina>
  )
}
