/*
 * Imagen de un bloque editable. Acepta tres tipos de valor:
 * - ruta del manifiesto ("tecnologia/punta-zafiro.jpg"): la foto optimizada
 *   del repo, con srcset (ImagenPendiente);
 * - ruta pública ("/sesion/foto.jpg");
 * - URL subida desde el editor (Vercel Blob).
 */
import type { CSSProperties } from 'react'
import { ImagenPendiente, existeImagen, urlImagen } from '../components/ImagenPendiente'

interface Props {
  src: string
  alt: string
  /** "3:2", "1:1"… */
  proporcion: string
  sizes?: string
  className?: string
  claseProporcion?: string
  imgClassName?: string
  prioridad?: boolean
}

export function Foto({ src, alt, proporcion, sizes, className = '', claseProporcion, imgClassName = '', prioridad }: Props) {
  // Ruta del manifiesto (aunque la foto todavía no exista: ImagenPendiente
  // pinta el aviso de "Imagen pendiente"). Solo las URL y rutas públicas
  // ("/…") van directo a <img>.
  if (src && (existeImagen(src) || !/^(https?:)?\//.test(src))) {
    return (
      <ImagenPendiente
        ruta={src}
        proporcion={proporcion}
        alt={alt}
        sizes={sizes}
        className={className}
        claseProporcion={claseProporcion}
        imgClassName={imgClassName}
        prioridad={prioridad}
      />
    )
  }
  const [w, h] = proporcion.split(':').map(Number)
  const estilo: CSSProperties | undefined = claseProporcion ? undefined : { aspectRatio: `${w} / ${h}` }
  return (
    <div className={`relative overflow-hidden ${claseProporcion ?? ''} ${className}`} style={estilo}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading={prioridad ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-rosa-satin text-[14px] text-ink/50">Sin imagen</div>
      )}
    </div>
  )
}

/** URL directa de una imagen (para posters de video y carruseles). */
export function urlFoto(src: string): string {
  return (existeImagen(src) ? urlImagen(src) : src) ?? src
}
