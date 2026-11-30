/*
 * Bloques de las páginas internas (láser, cera, HIFU, otros servicios). Van
 * dentro del contenedor de PageShell, uno debajo de otro con `mt-20 sm:mt-28`,
 * igual que estaban escritos a mano en cada página.
 *
 * `ancla` es el id HTML de la sección (para enlaces como /laser#preguntas).
 * No se llama `id` porque Puck usa `id` para identificar cada bloque.
 */
import { Link } from 'react-router-dom'
import { Faq } from '../components/Faq'
import { SectionHeading } from '../components/PageShell'
import { TestimoniosSection } from '../components/Testimonios'
import { VideoAccent } from '../components/VideoAccent'
import { WhatsAppCTA, WhatsAppSection } from '../components/WhatsAppCTA'
import { CLAIMS } from '../data/marca'
import { CRACK_MUJER, FULL_BODY, MSI, NIVELES_BIKINI, ZONAS, formatPrecio } from '../data/precios'
import type { Precio } from '../data/precios'
import type { FaqItem } from '../data/faq'
import {
  TESTIMONIOS_CERA,
  TESTIMONIOS_HIFU,
  TESTIMONIOS_HOME,
  TESTIMONIOS_LASER,
  TESTIMONIOS_LASER_BIKINI,
  TESTIMONIOS_LASER_CUERPO_COMPLETO,
  TESTIMONIOS_LASER_ZONAS,
  TESTIMONIOS_OTROS_SERVICIOS,
} from '../data/testimonios'
import { useFaqJsonLd } from '../hooks/useJsonLd'
import type { WhatsAppClickContext } from '../lib/analytics'
import { urlFoto } from './Foto'
import type { PropsEditor, TextoEditable } from './tipos'

const linkClase =
  'inline-flex min-h-11 items-center text-[15px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink'

/* -------------------------------------------------------------------------- */
/* Láser: elige cómo armar tu tratamiento                                      */
/* -------------------------------------------------------------------------- */

function desde(precios: Precio[]): string {
  const cargados = precios.filter((p): p is number => p !== null)
  if (cargados.length === 0) return 'Precio por WhatsApp'
  return `Desde ${formatPrecio(Math.min(...cargados))}`
}

const FULL_BODY_CONTEXT: WhatsAppClickContext = {
  sku: FULL_BODY.slug,
  nombre: 'el Full Body',
  categoria: 'laser',
  articulo: 'el',
  valor: FULL_BODY.precioPaquete ?? undefined,
  placement: 'card',
}

const CRACK_MUJER_CONTEXT: WhatsAppClickContext = {
  sku: 'laser-crack-mujer',
  nombre: 'el paquete Crack Mujer',
  categoria: 'laser',
  articulo: 'el',
  valor: CRACK_MUJER.precioPaquete ?? undefined,
  placement: 'card',
}

export interface PropsOpcionesLaser extends PropsEditor {
  titulo: TextoEditable
  fullBodyTitulo: TextoEditable
  fullBodyTexto: TextoEditable
  fullBodyBoton: TextoEditable
  zonasTexto: TextoEditable
  bikiniTexto: TextoEditable
  crackTexto: TextoEditable
}

export const DEFECTO_OPCIONES_LASER: PropsOpcionesLaser = {
  titulo: 'Elige cómo armar tu tratamiento',
  fullBodyTitulo: 'Cuerpo completo',
  fullBodyTexto: 'Todas las zonas en una sesión, al mejor precio por área.',
  fullBodyBoton: 'Cotizar Full Body',
  zonasTexto: 'A la carta. Precio de cada zona individual y a qué combo te conviene pasarte si tratas más de una.',
  bikiniTexto: `${NIVELES_BIKINI.length} niveles. Del bikini básico al brazilian, con la cobertura de cada nivel.`,
  crackTexto: 'Paquete de 8 sesiones a precio cerrado.',
}

/*
 * Hub de láser (rediseño nov/26). La clienta llega a elegir cómo armar su
 * tratamiento: Full Body como la oferta destacada (blush-100, una sola por
 * bloque) y, al lado, las otras tres formas con su precio de entrada. Los
 * precios salen de data/precios.ts; acá solo se editan los textos.
 */
export function OpcionesLaser(p: PropsOpcionesLaser) {
  return (
    <section id="precios" className="scroll-anchor mt-20 sm:mt-28">
      <SectionHeading>{p.titulo}</SectionHeading>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-8">
        <article className="rounded-2xl bg-blush-100 p-6 sm:p-8">
          <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink">{p.fullBodyTitulo}</h3>
          <p className="mt-1 text-[15px] text-blush-900/80">Full Body, {FULL_BODY.sesiones ?? 8} sesiones</p>

          <p className="mt-6 text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {formatPrecio(FULL_BODY.precioPaquete) ?? 'Precio por WhatsApp'}
          </p>
          <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-blush-900/85">{p.fullBodyTexto}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <WhatsAppCTA context={FULL_BODY_CONTEXT} className="w-full sm:w-auto">
              {p.fullBodyBoton}
            </WhatsAppCTA>
            <Link to="/laser/cuerpo-completo" className={`${linkClase} justify-center sm:justify-start`}>
              Ver qué incluye
            </Link>
          </div>
        </article>

        <div className="rounded-2xl bg-white px-6 ring-1 ring-black/[0.06] sm:px-8">
          <ul className="divide-y divide-black/[0.08]">
            <li className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <h3 className="text-[19px] font-semibold text-ink">Por zonas</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-neutral-600">{p.zonasTexto}</p>
              </div>
              <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:items-end sm:gap-0">
                <span className="text-[17px] font-semibold text-ink tabular-nums">{desde(ZONAS.map((z) => z.precioPaquete))}</span>
                <Link to="/laser/zonas" className={linkClase}>
                  Ver detalle
                </Link>
              </div>
            </li>

            <li className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <h3 className="text-[19px] font-semibold text-ink">Bikini</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-neutral-600">{p.bikiniTexto}</p>
              </div>
              <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:items-end sm:gap-0">
                <span className="text-[17px] font-semibold text-ink tabular-nums">
                  {desde(NIVELES_BIKINI.map((n) => n.precioPaquete))}
                </span>
                <Link to="/laser/bikini" className={linkClase}>
                  Ver detalle
                </Link>
              </div>
            </li>

            {/* Sin ruta propia: es un paquete puntual, no un hub con sub-ruta. */}
            <li className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <h3 className="text-[19px] font-semibold text-ink">Crack Mujer</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-neutral-600">{p.crackTexto}</p>
              </div>
              <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:items-end sm:gap-0">
                <span className="text-[17px] font-semibold text-ink tabular-nums">
                  {formatPrecio(CRACK_MUJER.precioPaquete) ?? 'Por WhatsApp'}
                </span>
                <WhatsAppCTA context={CRACK_MUJER_CONTEXT} variant="link">
                  Cotizar
                </WhatsAppCTA>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {MSI.disponible && (
        <p className="mt-6 text-[15px] text-neutral-600">
          {MSI.meses.length > 0 ? `Hasta ${Math.max(...MSI.meses)} meses sin intereses con tarjetas participantes.` : MSI.nota}
        </p>
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Lista de beneficios (título a la izquierda, puntos a la derecha)            */
/* -------------------------------------------------------------------------- */

export interface PropsBeneficios extends PropsEditor {
  ancla: string
  titulo: TextoEditable
  intro: TextoEditable
  puntos: { titulo: string; texto: string }[]
  /** Ancho de la columna de títulos de cada punto. 'apilado' = título arriba del texto. */
  etiquetas: 'chica' | 'media' | 'grande' | 'apilado'
  /** Con foto: la foto a la izquierda y título + puntos a la derecha. */
  imagen: string
  alt: string
  /** Con video: el video debajo del título, en la columna izquierda. */
  video: string
  poster: string
  pieVideo: string
}

// La comodidad va primero a propósito: es la objeción #1 antes de precio o tecnología.
export const DEFECTO_BENEFICIOS: PropsBeneficios = {
  ancla: 'beneficios',
  titulo: 'El protocolo',
  intro: '',
  puntos: [
    { titulo: 'Sesión cómoda', texto: CLAIMS.comodidad },
    { titulo: 'Protocolo propio', texto: CLAIMS.protocolo },
    { titulo: 'Tecnología de punta', texto: CLAIMS.tecnologia },
    { titulo: 'Experiencia real', texto: CLAIMS.experiencia },
  ],
  etiquetas: 'media',
  imagen: '',
  alt: '',
  video: '',
  poster: '',
  pieVideo: '',
}

const COLUMNA_ETIQUETA = {
  chica: 'sm:grid-cols-[10rem_1fr] sm:gap-6',
  media: 'sm:grid-cols-[11rem_1fr] sm:gap-6',
  grande: 'sm:grid-cols-[12rem_1fr] sm:gap-6',
  apilado: '',
} as const

function Puntos({ puntos, etiquetas, className = '' }: Pick<PropsBeneficios, 'puntos' | 'etiquetas'> & { className?: string }) {
  return (
    <dl className={`divide-y divide-black/[0.08] border-y border-black/[0.08] ${className}`}>
      {(puntos ?? []).map(({ titulo, texto }, i) => (
        <div key={i} className={`grid gap-1 py-5 ${COLUMNA_ETIQUETA[etiquetas] ?? COLUMNA_ETIQUETA.media}`}>
          <dt className="text-[15px] font-semibold text-morado-700">{titulo}</dt>
          <dd className="text-[17px] leading-snug text-ink">{texto}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ListaBeneficios({ ancla, titulo, intro, puntos, etiquetas, imagen, alt, video, poster, pieVideo }: PropsBeneficios) {
  const id = ancla || undefined
  const anclaClase = ancla ? 'scroll-anchor ' : ''

  if (imagen) {
    return (
      <section id={id} className={`${anclaClase}mt-20 grid gap-10 sm:mt-28 md:grid-cols-[0.8fr_1.2fr] md:items-center lg:gap-16`}>
        <img
          src={urlFoto(imagen)}
          alt={alt}
          loading="lazy"
          width={480}
          height={640}
          className="aspect-[4/3] w-full rounded-2xl object-cover object-[50%_62%] md:aspect-[3/4] md:max-w-sm"
        />
        <div>
          <SectionHeading>{titulo}</SectionHeading>
          {intro && <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{intro}</p>}
          <Puntos puntos={puntos} etiquetas={etiquetas} className="mt-8" />
        </div>
      </section>
    )
  }

  const encabezado =
    intro || video ? (
      <div>
        <SectionHeading>{titulo}</SectionHeading>
        {intro && <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{intro}</p>}
        {video && (
          <figure className="mt-8 max-w-sm">
            <VideoAccent src={video} poster={poster || undefined} className="aspect-[3/4] w-full" />
            {pieVideo && <figcaption className="mt-3 text-[15px] text-neutral-600">{pieVideo}</figcaption>}
          </figure>
        )}
      </div>
    ) : (
      <SectionHeading>{titulo}</SectionHeading>
    )

  return (
    <section id={id} className={`${anclaClase}mt-20 grid gap-10 sm:mt-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16`}>
      {encabezado}
      <Puntos puntos={puntos} etiquetas={etiquetas} className={video ? 'lg:self-start' : ''} />
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Línea de tiempo (qué esperar con el tiempo)                                */
/* -------------------------------------------------------------------------- */

export interface PropsLineaTiempo extends PropsEditor {
  titulo: TextoEditable
  etapas: { etiqueta: string; texto: string }[]
}

export const DEFECTO_LINEA_TIEMPO: PropsLineaTiempo = {
  titulo: 'Qué esperar con el tiempo',
  etapas: [
    { etiqueta: 'Sesión', texto: 'Sensación de firmeza inmediata.' },
    { etiqueta: '4 semanas', texto: 'El colágeno empieza a activarse.' },
    { etiqueta: '8–12 semanas', texto: 'Resultado visible: piel más firme y definida.' },
  ],
}

/* Va pegada a la sección anterior (mt-14), como continuación de "Cómo funciona". */
export function LineaTiempo({ titulo, etapas }: PropsLineaTiempo) {
  return (
    <div className="mt-14">
      <h3 className="text-2xl text-ink">{titulo}</h3>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-8">
        {(etapas ?? []).map((etapa, i) => (
          <li key={i} className="border-t border-black/[0.08] pt-4">
            <p className="text-[15px] font-semibold text-morado-700 tabular-nums">{etapa.etiqueta}</p>
            <p className="mt-1.5 text-[17px] leading-snug text-ink">{etapa.texto}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Galería de fotos verticales                                                */
/* -------------------------------------------------------------------------- */

export interface PropsGaleria extends PropsEditor {
  ancla: string
  titulo: string
  intro: string
  fotos: { imagen: string; alt: string }[]
}

/*
 * Fotos reales de sesión: mostramos el trato y el equipo en acción. NO son
 * antes/después (ver la memoria del rediseño): no rotular como resultados.
 */
export const DEFECTO_GALERIA: PropsGaleria = {
  ancla: 'sesion',
  titulo: 'Así es una sesión en Cire',
  intro: 'Nuestras cabinas y especialistas, tal como las vas a encontrar.',
  fotos: [
    { imagen: '/sesion/sesion-cabina.jpg', alt: 'Cabina de Cire preparada para una sesión de depilación láser' },
    { imagen: '/sesion/sesion-pieza-de-mano.jpg', alt: 'Pieza de mano del láser diodo con su pantalla, sobre la pierna de una clienta' },
    { imagen: '/sesion/sesion-especialista.jpg', alt: 'Especialista de Cire con uniforme de la marca durante una sesión de láser' },
  ],
}

export function GaleriaFotos({ ancla, titulo, intro, fotos }: PropsGaleria) {
  return (
    <section id={ancla || undefined} className="mt-20 sm:mt-28">
      <SectionHeading>{titulo}</SectionHeading>
      {intro && <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{intro}</p>}
      <div className="-mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
        {(fotos ?? []).map(({ imagen, alt }, i) => (
          <img
            key={`${imagen}-${i}`}
            src={urlFoto(imagen)}
            alt={alt}
            loading="lazy"
            width={480}
            height={640}
            className="aspect-[3/4] w-[72%] shrink-0 snap-start rounded-2xl object-cover sm:w-full"
          />
        ))}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Reseñas                                                                    */
/* -------------------------------------------------------------------------- */

export const LISTAS_RESENAS = {
  laser: { nombre: 'Láser', lista: TESTIMONIOS_LASER },
  laserZonas: { nombre: 'Láser por zonas', lista: TESTIMONIOS_LASER_ZONAS },
  laserBikini: { nombre: 'Láser bikini', lista: TESTIMONIOS_LASER_BIKINI },
  laserCuerpoCompleto: { nombre: 'Láser cuerpo completo', lista: TESTIMONIOS_LASER_CUERPO_COMPLETO },
  cera: { nombre: 'Cera', lista: TESTIMONIOS_CERA },
  hifu: { nombre: 'HIFU', lista: TESTIMONIOS_HIFU },
  otrosServicios: { nombre: 'Otros servicios', lista: TESTIMONIOS_OTROS_SERVICIOS },
  inicio: { nombre: 'Inicio', lista: TESTIMONIOS_HOME },
} as const

export type ListaResenas = keyof typeof LISTAS_RESENAS

export interface PropsResenasInterna extends PropsEditor {
  ancla: string
  lista: ListaResenas
  titulo: string
}

export const DEFECTO_RESENAS_INTERNA: PropsResenasInterna = { ancla: 'resenas', lista: 'laser', titulo: '' }

export function ResenasInterna({ ancla, lista, titulo }: PropsResenasInterna) {
  const testimonios = LISTAS_RESENAS[lista]?.lista ?? []
  return (
    <section id={ancla || undefined} className={`${ancla ? 'scroll-anchor ' : ''}mt-20 sm:mt-28`}>
      <TestimoniosSection testimonios={[...testimonios]} titulo={titulo || undefined} />
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Preguntas frecuentes                                                       */
/* -------------------------------------------------------------------------- */

export interface PropsPreguntasInterna extends PropsEditor {
  ancla: string
  titulo: string
  intro: string
  preguntas: FaqItem[]
  /** Foto a la izquierda de las preguntas (opcional). */
  imagen: string
  alt: string
  /** Video a la derecha de las preguntas, solo en computadora (opcional). */
  video: string
  poster: string
}

export const DEFECTO_PREGUNTAS_INTERNA: PropsPreguntasInterna = {
  ancla: 'preguntas',
  titulo: 'Preguntas frecuentes',
  intro: 'Lo que más nos preguntan antes de empezar. Si tu duda no está aquí, escríbenos por WhatsApp.',
  preguntas: [],
  imagen: '',
  alt: '',
  video: '',
  poster: '',
}

export function PreguntasInterna({ ancla, titulo, intro, preguntas, imagen, alt, video, poster }: PropsPreguntasInterna) {
  const items = (preguntas ?? []).filter((p) => p.pregunta && p.respuesta)
  // El FAQPage marca exactamente las preguntas visibles, ni una más.
  useFaqJsonLd(items)
  const id = ancla || undefined
  const anclaClase = ancla ? 'scroll-anchor ' : ''
  const faq = <Faq items={items} titulo={titulo} intro={intro || undefined} />

  if (imagen) {
    return (
      <section id={id} className={`${anclaClase}mt-20 grid gap-10 sm:mt-28 md:grid-cols-[0.8fr_1.2fr] md:items-start lg:gap-16`}>
        <img
          src={urlFoto(imagen)}
          alt={alt}
          loading="lazy"
          width={480}
          height={640}
          className="aspect-[4/3] w-full rounded-2xl object-cover object-[50%_62%] md:aspect-[3/4] md:max-w-sm"
        />
        {faq}
      </section>
    )
  }
  if (video) {
    return (
      <section id={id} className={`${anclaClase}mt-20 grid gap-10 sm:mt-28 lg:grid-cols-[1fr_280px] lg:gap-16`}>
        {faq}
        <VideoAccent src={video} poster={poster || undefined} className="hidden aspect-[3/4] w-full lg:mt-24 lg:block" />
      </section>
    )
  }
  return (
    <section id={id} className={`${anclaClase}mt-20 sm:mt-28`}>
      {faq}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Cierre rosa con botón de WhatsApp o agenda                                 */
/* -------------------------------------------------------------------------- */

export interface PropsCierreInterna extends PropsEditor {
  ancla: string
  titulo: string
  texto: string
  boton: TextoEditable
  accion: 'whatsapp' | 'agendar'
  /** Video a la derecha (opcional, solo desde tableta). */
  video: string
  poster: string
  videoEtiqueta: string
  videoTitulo: string
  /** Para medir clics (Meta y GA4) y armar el mensaje de WhatsApp: no se editan desde el portal. */
  sku: string
  servicio: string
  categoria: string
  articulo: string
}

export const DEFECTO_CIERRE_INTERNA: PropsCierreInterna = {
  ancla: 'agendar',
  titulo: '¿Lo armamos juntas?',
  texto: 'Cuéntanos qué zona te interesa y te pasamos precios y disponibilidad.',
  boton: 'Escríbenos por WhatsApp',
  accion: 'whatsapp',
  video: '',
  poster: '',
  videoEtiqueta: '',
  videoTitulo: '',
  sku: 'general',
  servicio: 'información',
  categoria: 'general',
  articulo: '',
}

export function CierreInterna(p: PropsCierreInterna) {
  return (
    <WhatsAppSection
      id={p.ancla || undefined}
      context={{
        sku: p.sku,
        nombre: p.servicio,
        categoria: p.categoria,
        ...(p.articulo ? { articulo: p.articulo as WhatsAppClickContext['articulo'] } : {}),
      }}
      titulo={p.titulo}
      texto={p.texto}
      accion={p.accion}
      videoSrc={p.video || undefined}
      videoPoster={p.poster || undefined}
      videoCaption={p.video && (p.videoEtiqueta || p.videoTitulo) ? { tag: p.videoEtiqueta, title: p.videoTitulo } : undefined}
    >
      {p.boton}
    </WhatsAppSection>
  )
}
