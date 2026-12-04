import { IlustracionBikini } from '../IlustracionBikini'
import { ImagenPendiente } from '../ImagenPendiente'
import { FONDO_ILUSTRACION } from '../../data/imagenes'
import { fotoProducto } from '../../lib/tienda'

/*
 * Foto de una zona en la tienda. Todas van sobre el mismo fondo claro de las
 * ilustraciones de zonas, para que la rejilla se lea pareja como un catálogo:
 * - Bikini: la ilustración de cada nivel (las mismas de /laser/bikini).
 * - Zona sin ilustración todavía: el fondo con el nombre, en lugar de la
 *   tarjeta "Imagen pendiente", que en una tienda se lee como algo roto.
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
  /** Miniatura: sin nombre en el respaldo. */
  compacta?: boolean
}) {
  const [pw, ph] = proporcion.split(':').map(Number)

  if (slug.startsWith('bikini-')) {
    return (
      <div
        role="img"
        aria-label={`Depilación láser: ${nombre}`}
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
        style={{ aspectRatio: `${pw} / ${ph}`, backgroundColor: FONDO_ILUSTRACION }}
      >
        <IlustracionBikini slug={slug} className={slug === 'bikini-brazilian' ? 'w-[84%]' : 'w-[58%]'} />
      </div>
    )
  }

  return (
    <ImagenPendiente
      ruta={fotoProducto(slug, opcion)}
      proporcion={proporcion}
      alt={`Depilación láser: ${nombre}`}
      sizes={sizes}
      prioridad={prioridad}
      className={`[container-type:inline-size] ${className}`}
      respaldo={
        <div className="absolute inset-0 flex items-center justify-center p-[8cqw] text-center" style={{ backgroundColor: FONDO_ILUSTRACION }}>
          {!compacta && <span className="text-[9cqw] font-semibold text-[#121212]/55">{nombre}</span>}
        </div>
      }
    />
  )
}
