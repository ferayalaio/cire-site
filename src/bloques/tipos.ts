import type { ReactNode } from 'react'

/**
 * Texto editable en línea. En el sitio público es un string; dentro del
 * editor, Puck lo entrega como un elemento que se puede escribir ahí mismo.
 * Por eso solo se usa como contenido (children), nunca dentro de un atributo
 * ni en cálculos.
 */
export type TextoEditable = ReactNode

export interface BloqueGuardado {
  type: string
  props: Record<string, unknown> & { id: string }
}

/** Forma de una página guardada (la misma `Data` de Puck). */
export interface DatosPagina {
  content: BloqueGuardado[]
  root?: { props?: Record<string, unknown> }
}

/** Props que Puck agrega al render dentro del editor. */
export interface PropsEditor {
  puck?: { isEditing?: boolean }
}

export interface DefBloque {
  /** Nombre visible en el editor. */
  nombre: string
  render: (props: never) => ReactNode
  /** Valores por defecto: lo que el sitio muestra hoy. */
  defecto: object
}
