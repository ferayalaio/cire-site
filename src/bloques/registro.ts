/*
 * Catálogo de bloques: qué componente pinta cada tipo y con qué valores por
 * defecto. Lo usan el sitio público (RenderPagina) y el editor
 * (src/admin/editor/config.tsx, que agrega los campos de Puck).
 *
 * El nombre del tipo (la clave) se guarda en el contenido publicado: no se
 * renombra una vez en uso, o esas secciones dejan de pintarse.
 */
import type { DefBloque } from './tipos'
import * as G from './generales'
import * as I from './inicio'
import * as N from './internas'
import * as S from './servicios'

export const BLOQUES = {
  HeroInicio: { nombre: 'Portada del inicio', render: I.HeroInicio, defecto: I.DEFECTO_HERO },
  PreciosInicio: { nombre: 'Precios (inicio)', render: I.PreciosInicio, defecto: I.DEFECTO_PRECIOS },
  ProtocoloInicio: { nombre: '¿Duele? (fondo ciruela)', render: I.ProtocoloInicio, defecto: I.DEFECTO_PROTOCOLO },
  SesionInicio: { nombre: 'Así es una sesión (videos)', render: I.SesionInicio, defecto: I.DEFECTO_SESION },
  ResenasInicio: { nombre: 'Reseñas', render: I.ResenasInicio, defecto: I.DEFECTO_RESENAS },
  OtrosInicio: { nombre: 'Otros tratamientos (carrusel)', render: I.OtrosInicio, defecto: I.DEFECTO_OTROS },
  UbicacionesInicio: { nombre: 'Sucursales', render: I.UbicacionesInicio, defecto: {} },
  PreguntasFrecuentes: { nombre: 'Preguntas frecuentes', render: I.PreguntasFrecuentes, defecto: I.DEFECTO_FAQ },
  CierreInicio: { nombre: 'Cierre con promoción', render: I.CierreInicio, defecto: I.DEFECTO_CIERRE },

  OpcionesLaser: { nombre: 'Elige cómo armar tu tratamiento (láser)', render: N.OpcionesLaser, defecto: N.DEFECTO_OPCIONES_LASER },
  ListaBeneficios: { nombre: 'Lista de beneficios', render: N.ListaBeneficios, defecto: N.DEFECTO_BENEFICIOS },
  GaleriaFotos: { nombre: 'Galería de fotos', render: N.GaleriaFotos, defecto: N.DEFECTO_GALERIA },
  ResenasInterna: { nombre: 'Reseñas de clientas', render: N.ResenasInterna, defecto: N.DEFECTO_RESENAS_INTERNA },
  PreguntasInterna: { nombre: 'Preguntas frecuentes (página de servicio)', render: N.PreguntasInterna, defecto: N.DEFECTO_PREGUNTAS_INTERNA },
  CierreInterna: { nombre: 'Cierre rosa con botón', render: N.CierreInterna, defecto: N.DEFECTO_CIERRE_INTERNA },
  LineaTiempo: { nombre: 'Línea de tiempo', render: N.LineaTiempo, defecto: N.DEFECTO_LINEA_TIEMPO },
  TextoVideo: { nombre: 'Texto con video al lado', render: S.TextoVideo, defecto: S.DEFECTO_TEXTO_VIDEO },

  NivelesBikini: { nombre: 'Niveles de bikini (precios)', render: S.NivelesBikiniBloque, defecto: {} },
  Catalogo: { nombre: 'Paquetes por número de sesiones (precios)', render: S.CatalogoBloque, defecto: S.DEFECTO_CATALOGO },
  PreciosZonas: { nombre: 'Precio por zona (láser)', render: S.PreciosZonas, defecto: S.DEFECTO_PRECIOS_ZONAS },
  CombosZonas: { nombre: 'Combos (láser)', render: S.CombosZonas, defecto: S.DEFECTO_COMBOS_ZONAS },
  PrecioFullBody: { nombre: 'Precio Full Body', render: S.PrecioFullBody, defecto: S.DEFECTO_PRECIO_FULL_BODY },
  PreciosCera: { nombre: 'Precios de cera', render: S.PreciosCera, defecto: S.DEFECTO_PRECIOS_CERA },
  ListaServicios: { nombre: 'Lista de servicios corporales (precios)', render: S.ListaServicios, defecto: S.DEFECTO_LISTA_SERVICIOS },
  HeroHifu: { nombre: 'Portada de HIFU', render: S.HeroHifu, defecto: S.DEFECTO_HERO_HIFU },
  PreciosHifu: { nombre: 'Precios de HIFU', render: S.PreciosHifu, defecto: S.DEFECTO_PRECIOS_HIFU },

  Texto: { nombre: 'Texto', render: G.BloqueTexto, defecto: G.DEFECTO_TEXTO },
  TextoImagen: { nombre: 'Texto con foto', render: G.BloqueTextoImagen, defecto: G.DEFECTO_TEXTO_IMAGEN },
  Imagen: { nombre: 'Foto', render: G.BloqueImagen, defecto: G.DEFECTO_IMAGEN },
  Video: { nombre: 'Video', render: G.BloqueVideo, defecto: G.DEFECTO_VIDEO },
  Llamada: { nombre: 'Llamado a agendar', render: G.BloqueLlamada, defecto: G.DEFECTO_LLAMADA },
} satisfies Record<string, DefBloque>

export type TipoBloque = keyof typeof BLOQUES

export function esTipoBloque(tipo: string): tipo is TipoBloque {
  return tipo in BLOQUES
}
