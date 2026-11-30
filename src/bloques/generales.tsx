/*
 * Bloques generales: los que el cliente agrega desde el editor para armar
 * contenido nuevo en cualquier página. Usan las mismas piezas del sitio
 * (Section, H2, Lead, botones de WhatsApp y agenda) para que algo creado por
 * el cliente se vea igual de cuidado que lo que diseñamos.
 *
 * Los fondos se limitan a los de la paleta (hueso, blanco, rosa satinado,
 * ciruela); el cliente elige uno de esos y no un color libre.
 */
import { Section } from '../components/Section'
import { useMarco } from './contexto'
import { AgendarCTA, WhatsAppCTA } from '../components/WhatsAppCTA'
import type { WhatsAppClickContext } from '../lib/analytics'
import { Foto } from './Foto'
import { H2, Lead } from './inicio'
import type { PropsEditor, TextoEditable } from './tipos'

export type Fondo = 'hueso' | 'blanco' | 'rosa' | 'ciruela'

const TONO: Record<Fondo, { tone: 'default' | 'alt' | 'dark'; className: string }> = {
  hueso: { tone: 'default', className: '' },
  blanco: { tone: 'default', className: 'bg-white' },
  rosa: { tone: 'alt', className: '' },
  ciruela: { tone: 'dark', className: '' },
}

/* Dentro de una página interna, el fondo de color es una banda redondeada. */
const BANDA_INTERNA: Record<Fondo, string> = {
  hueso: '',
  blanco: 'rounded-3xl bg-white px-6 py-12 ring-1 ring-black/[0.06] sm:px-12 sm:py-16',
  rosa: 'rounded-3xl bg-rosa-satin px-6 py-12 sm:px-12 sm:py-16',
  ciruela: 'rounded-3xl bg-ciruela px-6 py-12 text-hueso sm:px-12 sm:py-16',
}

function Fondo({ fondo, children }: { fondo: Fondo; children: React.ReactNode }) {
  const marco = useMarco()
  if (marco === 'interna') return <section className={`mt-20 sm:mt-28 ${BANDA_INTERNA[fondo] ?? ''}`}>{children}</section>
  const t = TONO[fondo] ?? TONO.hueso
  return (
    <Section tone={t.tone} className={t.className}>
      {children}
    </Section>
  )
}

export type TipoBoton = 'ninguno' | 'whatsapp' | 'agendar'

function Boton({ tipo, texto, sku }: { tipo: TipoBoton; texto: TextoEditable; sku: string }) {
  if (tipo === 'ninguno' || !texto) return null
  const contexto: WhatsAppClickContext = {
    sku,
    nombre: 'información',
    categoria: 'general',
    placement: 'seccion',
    ...(tipo === 'agendar' ? { intencion: 'agendar' as const } : {}),
  }
  const Cta = tipo === 'agendar' ? AgendarCTA : WhatsAppCTA
  return (
    <div className="mt-8">
      <Cta context={contexto} className="w-full sm:w-auto">
        {texto}
      </Cta>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

export interface PropsTexto extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
  fondo: Fondo
  centrado: 'no' | 'si'
  tipoBoton: TipoBoton
  boton: TextoEditable
}

export const DEFECTO_TEXTO: PropsTexto = {
  titulo: 'Un título para esta sección',
  texto: 'Escribe aquí el texto. Puede ser un aviso, una explicación de un tratamiento o lo que necesites contar.',
  fondo: 'hueso',
  centrado: 'no',
  tipoBoton: 'whatsapp',
  boton: 'Escríbenos por WhatsApp',
}

export function BloqueTexto({ titulo, texto, fondo, centrado, tipoBoton, boton }: PropsTexto) {
  const oscuro = fondo === 'ciruela'
  return (
    <Fondo fondo={fondo}>
      <div className={centrado === 'si' ? 'mx-auto max-w-3xl text-center [&_p]:mx-auto' : 'max-w-3xl'}>
        <H2 oscuro={oscuro}>{titulo}</H2>
        <Lead oscuro={oscuro} className="whitespace-pre-line">
          {texto}
        </Lead>
        <Boton tipo={tipoBoton} texto={boton} sku="bloque-texto" />
      </div>
    </Fondo>
  )
}

/* -------------------------------------------------------------------------- */

export interface PropsTextoImagen extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
  imagen: string
  alt: string
  lado: 'izquierda' | 'derecha'
  fondo: Fondo
  tipoBoton: TipoBoton
  boton: TextoEditable
}

export const DEFECTO_TEXTO_IMAGEN: PropsTextoImagen = {
  titulo: 'Título de la sección',
  texto: 'Cuenta aquí lo que quieras destacar. La foto se ajusta sola en celular y en computadora.',
  imagen: 'cta/recepcion.jpg',
  alt: 'Recepción de una sucursal de CIRE Depilación',
  lado: 'izquierda',
  fondo: 'hueso',
  tipoBoton: 'whatsapp',
  boton: 'Cotizar por WhatsApp',
}

export function BloqueTextoImagen({ titulo, texto, imagen, alt, lado, fondo, tipoBoton, boton }: PropsTextoImagen) {
  const oscuro = fondo === 'ciruela'
  return (
    <Fondo fondo={fondo}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Foto
          src={imagen}
          alt={alt}
          proporcion="4:3"
          sizes="(min-width: 1024px) 45vw, 100vw"
          className={`rounded-media ${lado === 'derecha' ? 'lg:order-2' : ''}`}
        />
        <div>
          <H2 oscuro={oscuro}>{titulo}</H2>
          <Lead oscuro={oscuro} className="whitespace-pre-line">
            {texto}
          </Lead>
          <Boton tipo={tipoBoton} texto={boton} sku="bloque-texto-imagen" />
        </div>
      </div>
    </Fondo>
  )
}

/* -------------------------------------------------------------------------- */

export interface PropsImagen extends PropsEditor {
  imagen: string
  alt: string
  pie: TextoEditable
  formato: '16:9' | '3:2' | '1:1' | '4:5'
}

export const DEFECTO_IMAGEN: PropsImagen = {
  imagen: 'cta/recepcion.jpg',
  alt: 'Recepción de una sucursal de CIRE Depilación',
  pie: '',
  formato: '16:9',
}

/** En el inicio cada bloque trae su contenedor; en una página interna ya lo pone PageShell. */
function Contenedor({ ancho = 'max-w-6xl', relleno, children }: { ancho?: string; relleno: string; children: React.ReactNode }) {
  const marco = useMarco()
  if (marco === 'interna') return <section className="mt-20 sm:mt-28">{children}</section>
  return (
    <section className={relleno}>
      <div className={`mx-auto px-6 sm:px-10 ${ancho}`}>{children}</div>
    </section>
  )
}

export function BloqueImagen({ imagen, alt, pie, formato }: PropsImagen) {
  return (
    <Contenedor relleno="py-10 sm:py-14">
      <figure>
        <Foto src={imagen} alt={alt} proporcion={formato} sizes="(min-width: 1152px) 72rem, 100vw" className="rounded-media" />
        {pie && <figcaption className="mt-3 text-[14px] text-neutral-600">{pie}</figcaption>}
      </figure>
    </Contenedor>
  )
}

/* -------------------------------------------------------------------------- */

export interface PropsVideo extends PropsEditor {
  titulo: TextoEditable
  video: string
  poster: string
}

export const DEFECTO_VIDEO: PropsVideo = {
  titulo: '',
  video: '',
  poster: '',
}

/** Acepta un MP4 subido al editor o un enlace de YouTube. */
function idYoutube(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  return m ? m[1] : null
}

export function BloqueVideo({ titulo, video, poster }: PropsVideo) {
  const yt = video ? idYoutube(video) : null
  return (
    <Contenedor ancho="max-w-5xl" relleno="py-14 sm:py-20">
      <div>
        {titulo && <H2 className="mb-8">{titulo}</H2>}
        <div className="overflow-hidden rounded-media bg-ink/5" style={{ aspectRatio: '16 / 9' }}>
          {yt ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}`}
              title={typeof titulo === 'string' && titulo ? titulo : 'Video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full"
            />
          ) : video ? (
            <video src={video} poster={poster || undefined} controls playsInline preload="metadata" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-[15px] text-ink/50">Elige un video en el panel de la derecha</div>
          )}
        </div>
      </div>
    </Contenedor>
  )
}

/* -------------------------------------------------------------------------- */

export interface PropsLlamada extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
  tipoBoton: TipoBoton
  boton: TextoEditable
}

export const DEFECTO_LLAMADA: PropsLlamada = {
  titulo: 'Agenda tu primera sesión',
  texto: 'Agenda tu evaluación sin costo en la sucursal más cercana.',
  tipoBoton: 'agendar',
  boton: 'Agendar cita',
}

export function BloqueLlamada({ titulo, texto, tipoBoton, boton }: PropsLlamada) {
  return (
    <Contenedor relleno="py-14 sm:py-20">
      <div>
        <div className="rounded-media bg-rosa-promo px-6 py-12 text-center sm:px-12 sm:py-16">
          <H2 className="mx-auto max-w-[22ch]">{titulo}</H2>
          <p className="mx-auto mt-4 max-w-[52ch] text-[17px] leading-relaxed text-ink/80">{texto}</p>
          <Boton tipo={tipoBoton} texto={boton} sku="bloque-llamada" />
        </div>
      </div>
    </Contenedor>
  )
}
