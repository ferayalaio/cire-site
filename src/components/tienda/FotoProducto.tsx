import { IlustracionBikini } from '../IlustracionBikini'
import { ImagenPendiente } from '../ImagenPendiente'
import { FONDO_HEX, ZONAS_FOTO } from '../../data/imagenes'
import { fotoProducto } from '../../lib/tienda'

const FONDO_BIKINI: Record<string, string> = {
  'bikini-basico': '#fcc8d8',
  'bikini-sexy': '#d6457a',
  'bikini-french': '#7b2c6e',
  'bikini-brazilian': '#4b1839',
}

/*
 * Foto de una zona en la tienda. Si la zona todavía no tiene ilustración, en
 * lugar de la tarjeta "Imagen pendiente" (que en una tienda se lee como algo
 * roto) va un mosaico de marca: el fondo de esa zona con su nombre.
 */
export function FotoProducto({
  slug,
  opcion,
  nombre,
  proporcion = '4:5',
  sizes,
  prioridad = false,
  className = '',
  compacta = false,
}: {
  slug: string
  opcion?: string
  nombre: string
  proporcion?: string
  sizes?: string
  prioridad?: boolean
  className?: string
  /** Miniatura: sin nombre en el mosaico de respaldo. */
  compacta?: boolean
}) {
  // Bikini: cada nivel con su ilustración y el color de su escalón (mismos que /laser/bikini).
  const fondoBikini = FONDO_BIKINI[slug]
  if (fondoBikini) {
    const [pw, ph] = proporcion.split(':').map(Number)
    return (
      <div
        role="img"
        aria-label={`Depilación láser: ${nombre}`}
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
        style={{ aspectRatio: `${pw} / ${ph}`, backgroundColor: fondoBikini }}
      >
        <IlustracionBikini slug={slug} className={slug === 'bikini-brazilian' ? 'w-[86%]' : 'w-[62%]'} />
      </div>
    )
  }
  const ruta = fotoProducto(slug, opcion)
  const claveFoto = ruta.replace(/^zonas\//, '').replace(/\.jpg$/, '')
  const fondo = ZONAS_FOTO[claveFoto]?.fondo ?? 'rosa'
  const tinta = fondo === 'ciruela' ? 'text-white' : 'text-ciruela'
  return (
    <ImagenPendiente
      ruta={ruta}
      proporcion={proporcion}
      alt={`Depilación láser: ${nombre}`}
      sizes={sizes}
      prioridad={prioridad}
      className={`[container-type:inline-size] ${className}`}
      respaldo={
        <div className="absolute inset-0 flex items-end p-[8cqw]" style={{ backgroundColor: FONDO_HEX[fondo] }}>
          {!compacta && (
            <span className={`font-display text-[13cqw] leading-[0.95] font-medium tracking-[-0.02em] ${tinta}`}>{nombre}</span>
          )}
        </div>
      }
    />
  )
}
