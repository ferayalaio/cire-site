/*
 * Reemplazo de cualquier foto o video del sitio desde el editor (/admin).
 *
 * Cada medio se identifica por su ruta original ("zonas/axilas.jpg",
 * "/videos/laser-principal.mp4", "/hero/logo-160.webp"…). Si el cliente lo
 * reemplazó, `contenido.medios[ruta]` guarda la URL nueva (subida a Vercel
 * Blob) y los componentes base de multimedia (ImagenPendiente, LoopVideo,
 * VideoSesion, el logo, la portada del inicio) pintan esa en su lugar.
 *
 * Interceptar en los componentes base y no en cada página es a propósito:
 * así ningún medio queda fuera, aunque esté dentro de una tarjeta de precios
 * o de la cuadrícula de zonas, y uno nuevo que se agregue al código entra
 * solo.
 *
 * - Sitio público: los reemplazos son los publicados (llegan en el build).
 * - Editor: el estudio pone los del borrador, para verlos antes de publicar,
 *   y `registrar` le avisa qué medios usa la página que se está editando.
 */
import { createContext, useContext, useEffect, type ReactNode } from 'react'
import publicado from './publicado.json'

export type TipoMedio = 'imagen' | 'video'

export interface MedioUsado {
  clave: string
  tipo: TipoMedio
  /** Texto para reconocerlo en la lista (alt de la foto, título del video). */
  descripcion?: string
}

interface Valor {
  reemplazos: Record<string, string>
  registrar?: (medio: MedioUsado) => void
}

function publicados(): Record<string, string> {
  const m = (publicado as Record<string, unknown>).medios
  if (typeof m !== 'object' || m === null) return {}
  const res: Record<string, string> = {}
  for (const [k, v] of Object.entries(m)) if (typeof v === 'string' && v) res[k] = v
  return res
}

export const ContextoMedios = createContext<Valor>({ reemplazos: publicados() })

export function ProveedorMedios({ reemplazos, registrar, children }: Valor & { children: ReactNode }) {
  return <ContextoMedios.Provider value={{ reemplazos, registrar }}>{children}</ContextoMedios.Provider>
}

/**
 * URL a usar para un medio: el reemplazo si lo hay, o undefined para que el
 * componente siga con su lógica normal. `clave` vacía o undefined = no aplica.
 */
export function useReemplazo(clave: string | undefined, tipo: TipoMedio, descripcion?: string): string | undefined {
  const { reemplazos, registrar } = useContext(ContextoMedios)
  useEffect(() => {
    if (clave && registrar) registrar({ clave, tipo, descripcion })
  }, [clave, tipo, descripcion, registrar])
  return clave ? reemplazos[clave] : undefined
}
