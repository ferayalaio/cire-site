/*
 * Rutas que no son de ninguna página del código: si el cliente creó una
 * página con esa dirección desde el editor (/admin), se pinta; si no, 404.
 */
import { useLocation } from 'react-router-dom'
import { RenderPagina } from '../bloques/RenderPagina'
import { esPaginaNueva } from '../bloques/paginas'
import { NotFound } from './NotFound'

export function PaginaNueva() {
  const ruta = useLocation().pathname.replace(/\/+$/, '') || '/'
  if (!esPaginaNueva(ruta)) return <NotFound />
  return <RenderPagina ruta={ruta} />
}
