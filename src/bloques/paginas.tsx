/*
 * Páginas armadas con bloques y su contenido por defecto (lo que se ve si el
 * cliente nunca la editó). Para pasar otra página al editor:
 * 1. describirla acá: encabezado (si usa PageShell) y bloques en orden, con
 *    los textos que tiene hoy;
 * 2. en su componente de página, dejar solo useDocumentMeta y
 *    <RenderPagina ruta="…" />.
 *
 * Los `props` de cada bloque se suman a los valores por defecto del bloque
 * (src/bloques/registro.ts).
 */
import type { ReactNode } from 'react'
import { VideoAccent } from '../components/VideoAccent'
import { FAQ_LASER } from '../data/faq'
import { LASER_VIDEO_PRINCIPAL, LASER_VIDEO_PRINCIPAL_POSTER } from '../lib/constants'
import { BLOQUES, type TipoBloque } from './registro'
import type { DatosPagina } from './tipos'

export interface Encabezado {
  titulo: string
  intro: string
  compacto?: boolean
  migas?: { label: string; to: string }[]
  /** Foto o video a la derecha del título (solo escritorio). No se edita. */
  media?: () => ReactNode
}

export interface PaginaEditable {
  ruta: string
  nombre: string
  /** Páginas internas: el encabezado de PageShell. El inicio no lleva. */
  encabezado?: Encabezado
  bloques: { tipo: TipoBloque; props?: Record<string, unknown> }[]
}

export const PAGINAS_EDITABLES: PaginaEditable[] = [
  {
    ruta: '/',
    nombre: 'Inicio',
    bloques: [
      { tipo: 'HeroInicio' },
      { tipo: 'PreciosInicio' },
      { tipo: 'ProtocoloInicio' },
      { tipo: 'SesionInicio' },
      { tipo: 'ResenasInicio' },
      { tipo: 'OtrosInicio' },
      { tipo: 'UbicacionesInicio' },
      { tipo: 'PreguntasFrecuentes' },
      { tipo: 'CierreInicio' },
    ],
  },
  {
    ruta: '/laser',
    nombre: 'Láser',
    encabezado: {
      titulo: 'Depilación láser de diodo',
      intro: 'Elige cómo quieres armar tu tratamiento: zona por zona, un nivel de bikini, o cuerpo completo en una sola sesión.',
      media: () => <VideoAccent src={LASER_VIDEO_PRINCIPAL} poster={LASER_VIDEO_PRINCIPAL_POSTER} className="aspect-[4/5] w-full" />,
    },
    bloques: [
      { tipo: 'OpcionesLaser' },
      { tipo: 'ListaBeneficios' },
      { tipo: 'GaleriaFotos' },
      { tipo: 'ResenasInterna', props: { lista: 'laser' } },
      {
        tipo: 'PreguntasInterna',
        props: {
          titulo: 'Preguntas frecuentes sobre depilación láser',
          intro: 'Lo que más nos preguntan antes de empezar. Si tu duda no está aquí, escríbenos por WhatsApp.',
          preguntas: FAQ_LASER,
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Lo armamos juntas?',
          texto:
            'Resultados visibles desde la primera sesión. Cuéntanos qué zona te interesa y te pasamos precios y disponibilidad.',
          boton: 'Escríbenos por WhatsApp',
          sku: 'laser',
          servicio: 'depilación láser',
          categoria: 'laser',
        },
      },
    ],
  },
]

export function paginaEditable(ruta: string): PaginaEditable | undefined {
  return PAGINAS_EDITABLES.find((p) => p.ruta === ruta)
}

/** Datos por defecto de una página: sus bloques con ids estables y el encabezado en root. */
export function paginaPorDefecto(ruta: string): DatosPagina {
  const pagina = paginaEditable(ruta)
  return {
    root: { props: pagina?.encabezado ? { titulo: pagina.encabezado.titulo, intro: pagina.encabezado.intro } : {} },
    content: (pagina?.bloques ?? []).map(({ tipo, props }, i) => ({
      type: tipo,
      props: {
        ...(structuredClone(BLOQUES[tipo].defecto) as Record<string, unknown>),
        ...structuredClone(props ?? {}),
        id: `${tipo}-${i}`,
      },
    })),
  }
}
