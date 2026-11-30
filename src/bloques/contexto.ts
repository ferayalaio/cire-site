import { createContext, useContext } from 'react'

/**
 * Dónde se está pintando un bloque:
 * - 'inicio': secciones a todo lo ancho, cada una con su contenedor y fondo.
 * - 'interna': dentro del contenedor de PageShell (páginas de servicio); las
 *   secciones van una debajo de otra con `mt-20 sm:mt-28` y los fondos de
 *   color se vuelven bandas redondeadas.
 */
export type Marco = 'inicio' | 'interna'

export const ContextoMarco = createContext<Marco>('inicio')

export function useMarco(): Marco {
  return useContext(ContextoMarco)
}
