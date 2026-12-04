/*
 * Bloques propios de cada página de servicio: las secciones de precios, que
 * leen de data/precios.ts y data/promos.ts. Desde el editor se cambian sus
 * textos; los precios se cambian en "Precios y promoción".
 *
 * El diseño es el mismo que tenían escrito a mano en cada página (rediseño
 * nov/26). Cada sección trae `mt-20 sm:mt-28` para poder reordenarse; el
 * marco de la página anula el de la primera.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CatalogoSesiones } from '../components/CatalogoSesiones'
import { LoopVideo } from '../components/LoopVideo'
import { NivelesBikini } from '../components/NivelesBikini'
import { ComprarCTA } from '../components/ComprarCTA'
import { PageHeading, Placeholder, SectionHeading } from '../components/PageShell'
import { VideoAccent } from '../components/VideoAccent'
import { AgendarCTA, WhatsAppCTA } from '../components/WhatsAppCTA'
import {
  CERA,
  CIRE_SCULPT_ANTICELULITICO,
  CIRE_SCULPT_POST_OPERATORIO,
  COMBOS,
  FULL_BODY,
  HIFU_PROTOCOLOS,
  MOLDEO_CORPORAL,
  MSI,
  NIVELES_BIKINI,
  OTROS_SERVICIOS,
  PROMO_ACTIVA,
  ZONAS,
  formatPrecio,
  hayPrecio,
} from '../data/precios'
import type { OtroServicio, PaqueteConSesiones } from '../data/precios'
import { PROMO_TEMPORADA, precioPromoFullBody } from '../data/promos'
import type { WhatsAppClickContext } from '../lib/analytics'
import { HIFU_VIDEO_MOBILE, HIFU_VIDEO_MOBILE_POSTER, HIFU_VIDEO_REFERENCIA_1, HIFU_VIDEO_REFERENCIA_1_POSTER } from '../lib/constants'
import type { PropsEditor, TextoEditable } from './tipos'

const LINK =
  'inline-flex min-h-11 items-center text-[15px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink'

/* -------------------------------------------------------------------------- */
/* Bikini: los cuatro niveles                                                 */
/* -------------------------------------------------------------------------- */

/* Los 4 niveles van de menor a mayor cobertura; la interacción vive en components/NivelesBikini.tsx. */
export function NivelesBikiniBloque() {
  return (
    <section className="mt-20 sm:mt-28">
      {/* El h2 queda solo para lectores de pantalla: a la vista, los niveles
          van justo debajo del intro, sin otro bloque de texto en medio. */}
      <h2 className="sr-only">{`Los ${NIVELES_BIKINI.length} niveles de bikini`}</h2>
      <NivelesBikini />

      {!NIVELES_BIKINI.some((n) => n.cobertura) && (
        <div className="mt-10">
          <Placeholder label="Pendiente: descripción de cobertura de cada nivel y precios en src/data/precios.ts" />
        </div>
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Catálogo por número de sesiones (moldeo, Cire Sculpt, post operatorio)     */
/* -------------------------------------------------------------------------- */

export const CATALOGOS = {
  moldeoCorporal: { nombre: 'Moldeo corporal', paquetes: MOLDEO_CORPORAL },
  cireSculpt: { nombre: 'Cire Sculpt anticelulítico', paquetes: CIRE_SCULPT_ANTICELULITICO },
  postOperatorio: { nombre: 'Post operatorio', paquetes: CIRE_SCULPT_POST_OPERATORIO },
  hifu: { nombre: 'HIFU y faciales', paquetes: HIFU_PROTOCOLOS },
} as const

export interface PropsCatalogo extends PropsEditor {
  titulo: string
  catalogo: keyof typeof CATALOGOS
  boton: string
  sku: string
  servicio: string
  categoria: string
  articulo: string
}

export const DEFECTO_CATALOGO: PropsCatalogo = {
  titulo: 'Moldeo corporal',
  catalogo: 'moldeoCorporal',
  boton: 'Consultar por WhatsApp',
  sku: 'moldeo-corporal',
  servicio: 'moldeo corporal',
  categoria: 'otros',
  articulo: '',
}

export function CatalogoBloque({ titulo, catalogo, boton, sku, servicio, categoria, articulo }: PropsCatalogo) {
  const paquetes = CATALOGOS[catalogo]?.paquetes ?? []
  return (
    <div className="mt-20 sm:mt-28">
      <CatalogoSesiones
        titulo={titulo}
        paquetes={[...paquetes]}
        categoria={categoria}
        context={{ sku, nombre: servicio, categoria, ...(articulo ? { articulo: articulo as WhatsAppClickContext['articulo'] } : {}) }}
        ctaLabel={boton}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Láser por zonas                                                            */
/* -------------------------------------------------------------------------- */

function PrecioFila({ precio }: { precio: number | null }) {
  return <p className="shrink-0 text-right text-[17px] font-semibold text-ink tabular-nums">{formatPrecio(precio) ?? 'Por WhatsApp'}</p>
}

function Fila({ children }: { children: ReactNode }) {
  return <li className="flex items-center gap-4 py-4">{children}</li>
}

function Accion({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 flex-col items-end sm:flex-row sm:items-center sm:gap-4">{children}</div>
}

export interface PropsPreciosZonas extends PropsEditor {
  titulo: TextoEditable
  fullBodyTitulo: TextoEditable
  fullBodyTexto: TextoEditable
  fullBodyEnlace: TextoEditable
  bikiniTexto: TextoEditable
}

export const DEFECTO_PRECIOS_ZONAS: PropsPreciosZonas = {
  titulo: 'Precio por zona',
  fullBodyTitulo: 'Te puede convenir el Full Body',
  fullBodyTexto: 'Si estás sumando tres zonas o más, el paquete completo suele costar menos.',
  fullBodyEnlace: 'Ver qué incluye el Full Body',
  bikiniTexto: 'Del básico al brazilian, con la cobertura de cada nivel.',
}

export function PreciosZonas(p: PropsPreciosZonas) {
  const bikiniDesde = NIVELES_BIKINI.map((n) => n.precioPaquete).filter((x): x is number => x !== null)

  return (
    <section className="mt-20 grid gap-5 sm:mt-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-8">
      <div className="rounded-2xl bg-white px-5 py-6 ring-1 ring-black/[0.06] sm:p-8">
        <h2 className="text-2xl text-ink">{p.titulo}</h2>
        <p className="mt-1 text-[15px] text-neutral-600">Paquete por zona, en {ZONAS.length} zonas</p>

        <ul className="mt-4 divide-y divide-black/[0.08]">
          {ZONAS.map((zona) => (
            <Fila key={zona.slug}>
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-semibold text-ink">{zona.nombre}</p>
                {zona.sesiones !== null && (
                  <p className="text-[14px] text-neutral-600">
                    {zona.sesiones} sesiones
                    {zona.opciones && `, ${zona.opciones.map((o) => o.nombre.toLowerCase()).join(' o ')} a elegir`}
                  </p>
                )}
                {zona.sinComboExacto && (
                  <Link
                    to="/laser/cuerpo-completo"
                    className="mt-0.5 inline-flex min-h-6 items-center text-[14px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
                  >
                    Ahorra más con Full Body
                  </Link>
                )}
              </div>
              <Accion>
                <PrecioFila precio={zona.precioPaquete} />
                <WhatsAppCTA
                  variant="link"
                  context={{
                    sku: `laser-zona-${zona.slug}`,
                    nombre: `láser en ${zona.nombre}`,
                    categoria: 'laser',
                    placement: 'card',
                    valor: zona.precioPaquete ?? undefined,
                  }}
                >
                  Cotizar
                </WhatsAppCTA>
                <ComprarCTA slug={zona.slug} />
              </Accion>
            </Fila>
          ))}
        </ul>

        {!hayPrecio(...ZONAS.map((z) => z.precioPaquete)) && (
          <div className="mt-4">
            <Placeholder label="Pendiente: cargar precios del tarifario en src/data/precios.ts" />
          </div>
        )}
      </div>

      <div className="space-y-5 lg:sticky lg:top-28">
        <article className="rounded-2xl bg-blush-100 p-6 sm:p-8">
          <h2 className="text-2xl text-ink text-balance">{p.fullBodyTitulo}</h2>
          <p className="mt-2 text-[17px] leading-relaxed text-blush-900">{p.fullBodyTexto}</p>
          <p className="mt-6 text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {formatPrecio(FULL_BODY.precioPaquete) ?? 'Precio por WhatsApp'}
          </p>
          <p className="mt-2 text-[15px] text-blush-900/85">Cuerpo completo, {FULL_BODY.sesiones ?? 8} sesiones</p>
          <div className="mt-5 border-t border-blush-900/10 pt-3">
            <Link to="/laser/cuerpo-completo" className={LINK}>
              {p.fullBodyEnlace}
            </Link>
          </div>
        </article>

        <article className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
          <h2 className="text-2xl text-ink">Bikini</h2>
          <p className="mt-2 text-[17px] leading-relaxed text-neutral-700">{p.bikiniTexto}</p>
          {bikiniDesde.length > 0 && (
            <p className="mt-3 text-[15px] text-neutral-600">
              {NIVELES_BIKINI.length} niveles, desde{' '}
              <span className="font-semibold text-ink tabular-nums">{formatPrecio(Math.min(...bikiniDesde))}</span>
            </p>
          )}
          <div className="mt-5 border-t border-black/[0.08] pt-3">
            <Link to="/laser/bikini" className={LINK}>
              Ver los {NIVELES_BIKINI.length} niveles de bikini
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}

export interface PropsCombosZonas extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
}

export const DEFECTO_COMBOS_ZONAS: PropsCombosZonas = {
  titulo: 'Combos',
  texto:
    'Si tratas más de una zona, un combo casi siempre sale mejor que sumarlas sueltas. El precio del combo es fijo: quitar una zona no genera descuento.',
}

export function CombosZonas({ titulo, texto }: PropsCombosZonas) {
  return (
    <section className="mt-20 grid gap-8 sm:mt-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
      <div>
        <SectionHeading>{titulo}</SectionHeading>
        <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{texto}</p>
      </div>

      <div className="rounded-2xl bg-white px-5 py-2 ring-1 ring-black/[0.06] sm:px-8 sm:py-4">
        <ul className="divide-y divide-black/[0.08]">
          {COMBOS.map((combo) => (
            <Fila key={combo.slug}>
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-semibold text-ink">{combo.nombre}</p>
                {combo.sesiones !== null && <p className="text-[14px] text-neutral-600">{combo.sesiones} sesiones</p>}
              </div>
              <Accion>
                <PrecioFila precio={combo.precioPaquete} />
                <WhatsAppCTA
                  variant="link"
                  context={{
                    sku: combo.slug,
                    nombre: combo.nombre,
                    categoria: 'laser',
                    articulo: 'el',
                    placement: 'card',
                    valor: combo.precioPaquete ?? undefined,
                  }}
                >
                  Cotizar
                </WhatsAppCTA>
              </Accion>
            </Fila>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Láser cuerpo completo: precio + qué incluye                                */
/* -------------------------------------------------------------------------- */

export interface PropsPrecioFullBody extends PropsEditor {
  titulo: TextoEditable
  boton: TextoEditable
  tituloIncluye: TextoEditable
  subtituloIncluye: TextoEditable
}

export const DEFECTO_PRECIO_FULL_BODY: PropsPrecioFullBody = {
  titulo: 'Paquete Full Body',
  boton: 'Cotizar Full Body',
  tituloIncluye: 'Qué incluye',
  subtituloIncluye: 'Y lo que costaría cada zona por separado',
}

export function PrecioFullBody({ titulo, boton, tituloIncluye, subtituloIncluye }: PropsPrecioFullBody) {
  const promoFullBody = precioPromoFullBody()
  const filas = FULL_BODY.incluye.map((nombre) => {
    const zona = ZONAS.find((z) => z.nombre === nombre)
    return { nombre, precio: zona?.precioPaquete ?? null }
  })
  const sumaSueltas = filas.reduce((acc, fila) => acc + (fila.precio ?? 0), 0)
  const ahorro = FULL_BODY.precioPaquete !== null && sumaSueltas > FULL_BODY.precioPaquete ? sumaSueltas - FULL_BODY.precioPaquete : null

  return (
    <section className="mt-20 grid gap-5 sm:mt-28 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-8">
      <article className="rounded-2xl bg-blush-100 p-6 sm:p-8">
        <h2 className="text-2xl text-ink">{titulo}</h2>
        <p className="mt-1 text-[15px] text-blush-900/80">{FULL_BODY.sesiones ?? 8} sesiones</p>

        {promoFullBody !== null ? (
          <>
            {/* Nombre y fecha salen de la promoción editable (antes estaban escritos a mano). */}
            <p className="mt-6 text-[15px] font-semibold text-blush-600">
              Precio {PROMO_TEMPORADA.nombre}, {PROMO_TEMPORADA.hastaTexto}
            </p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
              <span className="text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {formatPrecio(promoFullBody)}
              </span>
              <span className="text-[17px] text-blush-900 line-through tabular-nums">
                <span className="sr-only">Precio regular </span>
                {formatPrecio(FULL_BODY.precioPaquete)}
              </span>
            </p>
          </>
        ) : (
          <p className="mt-6 text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {formatPrecio(FULL_BODY.precioPaquete) ?? 'Precio por WhatsApp'}
          </p>
        )}
        {MSI.disponible && (
          <p className="mt-3 text-[15px] text-blush-900/80">Hasta {Math.max(...MSI.meses)} meses sin intereses con tarjetas participantes.</p>
        )}

        <WhatsAppCTA
          context={{
            sku: FULL_BODY.slug,
            nombre: 'el Full Body',
            categoria: 'laser',
            articulo: 'el',
            valor: FULL_BODY.precioPaquete ?? undefined,
            placement: 'card',
          }}
          className="mt-8 w-full sm:w-auto"
        >
          {boton}
        </WhatsAppCTA>

        {FULL_BODY.noIncluye.length > 0 && (
          <p className="mt-6 border-t border-blush-900/10 pt-5 text-[15px] text-blush-900/80">
            No incluye {FULL_BODY.noIncluye.join(', ').toLowerCase()}: se cotizan aparte.
          </p>
        )}
      </article>

      <div className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
        <h2 className="text-2xl text-ink">{tituloIncluye}</h2>
        <p className="mt-1 text-[15px] text-neutral-600">{subtituloIncluye}</p>

        {filas.length > 0 ? (
          <>
            <ul className="mt-4 divide-y divide-black/[0.08]">
              {filas.map((fila) => (
                <li key={fila.nombre} className="flex items-baseline justify-between gap-4 py-3.5">
                  <span className="text-[17px] text-ink">{fila.nombre}</span>
                  <span className="text-[17px] text-neutral-600 tabular-nums">{formatPrecio(fila.precio) ?? 'Incluida'}</span>
                </li>
              ))}
            </ul>

            {ahorro !== null && (
              <dl className="mt-2 space-y-2 border-t-2 border-ink pt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[15px] text-neutral-700">Por separado</dt>
                  <dd className="text-[17px] text-neutral-700 line-through decoration-neutral-400 tabular-nums">{formatPrecio(sumaSueltas)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[17px] font-semibold text-ink">Con Full Body ahorras</dt>
                  <dd className="text-[20px] font-semibold text-ink tabular-nums">{formatPrecio(ahorro)}</dd>
                </div>
              </dl>
            )}
          </>
        ) : (
          <Placeholder label="Pendiente: listado de zonas incluidas en el Full Body" />
        )}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Cera: precio de entrada + zonas por categoría                              */
/* -------------------------------------------------------------------------- */

/*
 * Agrupa las zonas de `CERA` en 4 categorías. Si se agrega una zona nueva en
 * precios.ts, hay que sumarla acá o no aparece en la lista.
 */
const CATEGORIAS_CERA = [
  { key: 'piernas', nombre: 'Piernas', slugs: ['medias-piernas-arriba', 'medias-piernas-abajo', 'piernas-completas'] },
  { key: 'bikini-gluteos', nombre: 'Bikini y glúteos', slugs: ['bikini-basico', 'sexy-bikini', 'coxis', 'gluteos-con-crack'] },
  { key: 'brazos-axilas', nombre: 'Brazos y axilas', slugs: ['brazos-completos', 'axilas'] },
  { key: 'torso', nombre: 'Torso', slugs: ['abdomen', 'espalda-completa', 'hombros'] },
] as const

const MAS_ZONAS_CONTEXT: WhatsAppClickContext = {
  sku: 'cera-otras-zonas',
  nombre: 'otras zonas de cera',
  categoria: 'cera',
  articulo: 'las',
  placement: 'card',
}

export interface PropsPreciosCera extends PropsEditor {
  titulo: TextoEditable
  subtitulo: TextoEditable
  nota: TextoEditable
  boton: TextoEditable
  tituloLista: TextoEditable
}

export const DEFECTO_PRECIOS_CERA: PropsPreciosCera = {
  titulo: 'Precio por zona',
  subtitulo: 'Cera italiana, resultado inmediato',
  nota: 'También tenemos paquetes y combos de cera. ¿No encuentras tu zona? Pregúntanos por ella.',
  boton: 'Pregunta por WhatsApp',
  tituloLista: 'Zonas y precios',
}

export function PreciosCera(p: PropsPreciosCera) {
  const precios = CERA.map((zona) => zona.precio).filter((precio): precio is number => typeof precio === 'number')
  const desde = precios.length > 0 ? Math.min(...precios) : null
  const grupos = CATEGORIAS_CERA.map(({ key, nombre, slugs }) => ({
    key,
    nombre,
    zonas: slugs.map((slug) => CERA.find((zona) => zona.slug === slug)).filter((zona): zona is (typeof CERA)[number] => zona !== undefined),
  })).filter((grupo) => grupo.zonas.length > 0)

  return (
    <section id="precios" className="scroll-anchor mt-20 grid gap-5 sm:mt-28 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-8">
      <article className="rounded-2xl bg-blush-100 p-6 sm:p-8">
        <h2 className="text-2xl text-ink">{p.titulo}</h2>
        <p className="mt-1 text-[15px] text-blush-900/80">{p.subtitulo}</p>

        <p className="mt-6 text-[15px] text-blush-900/80">Desde</p>
        <p className="mt-1 text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
          {formatPrecio(desde) ?? 'Precio por WhatsApp'}
        </p>

        <p className="mt-6 border-t border-blush-900/10 pt-5 text-[17px] leading-relaxed text-blush-900/85">{p.nota}</p>

        <WhatsAppCTA context={MAS_ZONAS_CONTEXT} className="mt-6 w-full sm:w-auto">
          {p.boton}
        </WhatsAppCTA>
      </article>

      <div className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
        <h2 className="text-2xl text-ink">{p.tituloLista}</h2>

        {grupos.length > 0 ? (
          <div className="mt-2 divide-y divide-black/[0.08]">
            {grupos.map((grupo) => (
              <div key={grupo.key} className="py-5 last:pb-0">
                <h3 className="text-[15px] font-semibold text-ink">{grupo.nombre}</h3>
                <ul className="mt-2 divide-y divide-black/[0.08]">
                  {grupo.zonas.map((zona) => (
                    <li key={zona.slug} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="text-[17px] text-ink">{zona.nombre}</span>
                      <span className="text-[17px] font-semibold text-ink tabular-nums">{formatPrecio(zona.precio) ?? 'Precio por WhatsApp'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <Placeholder label="Pendiente: tabla de zonas con precio en src/data/precios.ts (campo CERA)" />
          </div>
        )}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Otros servicios: lista con precio "desde"                                  */
/* -------------------------------------------------------------------------- */

const LINK_TEXTO =
  'text-[15px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors group-hover:decoration-ink'

function ServicioFila({ servicio }: { servicio: OtroServicio }) {
  const precio = formatPrecio(servicio.precioDesde)
  const contenido = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[19px] font-semibold text-ink">{servicio.nombre}</span>
        <span className="mt-1 block text-[15px] leading-snug text-neutral-600">{servicio.resumen}</span>
      </span>
      <span className="shrink-0 text-right">
        {precio ? (
          <>
            <span className="block text-[14px] text-neutral-600">Desde</span>
            <span className="block text-[20px] font-semibold text-ink tabular-nums">{precio}</span>
          </>
        ) : (
          <span className="block text-[15px] text-neutral-600">Precio por WhatsApp</span>
        )}
      </span>
    </>
  )

  if (servicio.ruta) {
    return (
      <li>
        <Link to={servicio.ruta} className="group block py-5 sm:py-6">
          <span className="flex items-start gap-4 sm:gap-8">{contenido}</span>
          <span className={`mt-3 inline-flex min-h-11 items-center ${LINK_TEXTO}`}>Ver precios y sesiones</span>
        </Link>
      </li>
    )
  }

  return (
    <li className="py-5 sm:py-6">
      <div className="flex items-start gap-4 sm:gap-8">{contenido}</div>
      <WhatsAppCTA
        variant="link"
        className="mt-3"
        context={{ sku: servicio.slug, nombre: servicio.nombre, categoria: 'otros', placement: 'card', valor: servicio.precioDesde ?? undefined }}
      >
        Consultar
      </WhatsAppCTA>
    </li>
  )
}

export interface PropsListaServicios extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
}

export const DEFECTO_LISTA_SERVICIOS: PropsListaServicios = {
  titulo: 'Servicios y precios',
  texto: 'Cada servicio tiene su propia página con el detalle de precio por número de sesiones.',
}

export function ListaServicios({ titulo, texto }: PropsListaServicios) {
  return (
    <section id="precios" className="scroll-anchor mt-20 sm:mt-28">
      <SectionHeading>{titulo}</SectionHeading>
      <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{texto}</p>
      <ul className="mt-8 max-w-4xl divide-y divide-black/[0.08] border-y border-black/[0.08]">
        {OTROS_SERVICIOS.map((servicio) => (
          <ServicioFila key={servicio.slug} servicio={servicio} />
        ))}
      </ul>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* HIFU                                                                       */
/* -------------------------------------------------------------------------- */

const HERO_CTA_CONTEXT: WhatsAppClickContext = {
  sku: 'hifu-hero',
  nombre: 'el Cire Lift Protocol',
  categoria: 'hifu',
  articulo: 'el',
  placement: 'hero',
}

export interface PropsHeroHifu extends PropsEditor {
  titulo: TextoEditable
  subtitulo: TextoEditable
  texto: TextoEditable
  boton: TextoEditable
  enlace: TextoEditable
  video: string
  poster: string
}

export const DEFECTO_HERO_HIFU: PropsHeroHifu = {
  titulo: 'HIFU 4D: Cire Lift Protocol',
  subtitulo: 'Lifting sin cirugía, resultados desde el interior.',
  texto:
    'Un tratamiento diseñado para reafirmar, definir y rejuvenecer tu rostro y cuerpo trabajando desde las capas profundas de la piel. No buscamos un efecto de un día: buscamos que tu piel cambie desde adentro, con un resultado natural que se nota más con cada semana.',
  boton: 'Agenda tu valoración',
  enlace: 'Ver precios',
  video: HIFU_VIDEO_MOBILE,
  poster: HIFU_VIDEO_MOBILE_POSTER,
}

/*
 * Encabezado propio de HIFU (no usa PageShell): dos párrafos, botón de agenda
 * y video vertical. El margen inferior negativo deja la siguiente sección a la
 * misma distancia que tenía antes (mt-14 en lugar de mt-20/28).
 */
export function HeroHifu(p: PropsHeroHifu) {
  return (
    <div className="-mb-6 sm:-mb-14">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_320px] md:gap-14">
        <div>
          <PageHeading>{p.titulo}</PageHeading>
          <p className="mt-5 max-w-[60ch] text-[17px] font-semibold leading-relaxed text-ink sm:text-lg">{p.subtitulo}</p>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{p.texto}</p>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <AgendarCTA context={HERO_CTA_CONTEXT} className="w-full sm:w-auto">
              {p.boton}
            </AgendarCTA>
            <a
              href="#precios"
              className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
            >
              {p.enlace}
            </a>
          </div>
        </div>

        {/* Clip vertical real de una sesión; solo desde md, para que en el celular el precio llegue antes. */}
        <div className="hidden overflow-hidden rounded-2xl bg-blush-100 md:block">
          {p.video && <LoopVideo src={p.video} poster={p.poster || undefined} eager className="aspect-[4/5] w-full object-cover" />}
        </div>
      </div>

      {PROMO_ACTIVA && (
        <div className="mt-10 rounded-2xl bg-blush-100 px-6 py-4">
          <p className="text-[15px] text-blush-900/85">
            <span className="font-semibold text-ink">{PROMO_ACTIVA.nombre}:</span> {PROMO_ACTIVA.detalle}
          </p>
        </div>
      )}
    </div>
  )
}

function formatRango(desde: number | null, hasta?: number | null): string {
  const min = formatPrecio(desde)
  const max = hasta ? formatPrecio(hasta) : undefined
  if (!min) return 'Precio por WhatsApp'
  return max ? `${min}–${max}` : min
}

/** "Skin Renew (3 sesiones)" → "Skin Renew": agrupa los paquetes por línea de tratamiento. */
function nombreLinea(nombre: string): string {
  return nombre.replace(/\s*\(.*\)$/, '').replace(/\s+\d+\s+sesi(ó|o)n(es)?$/i, '')
}

/** Los resúmenes "Pendiente: …" son notas internas: no se publican. */
function resumenPublico(resumen: string): string | null {
  return resumen.startsWith('Pendiente') ? null : resumen
}

function agruparPorLinea(paquetes: PaqueteConSesiones[]) {
  const grupos: { linea: string; paquetes: PaqueteConSesiones[] }[] = []
  for (const paquete of paquetes) {
    const linea = nombreLinea(paquete.nombre)
    const grupo = grupos.find((g) => g.linea === linea)
    if (grupo) grupo.paquetes.push(paquete)
    else grupos.push({ linea, paquetes: [paquete] })
  }
  return grupos
}

function contextoPaquete(paquete: PaqueteConSesiones): WhatsAppClickContext {
  return { sku: paquete.slug, nombre: paquete.nombre, categoria: 'hifu', placement: 'card', valor: paquete.precioDesde ?? undefined }
}

export interface PropsPreciosHifu extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
  boton: TextoEditable
  tituloLista: TextoEditable
  subtituloLista: TextoEditable
}

export const DEFECTO_PRECIOS_HIFU: PropsPreciosHifu = {
  titulo: 'Elige cómo empezar',
  texto: 'Desde una sola sesión para conocer el efecto, hasta un protocolo completo pensado para resultados que se sostienen.',
  boton: 'Agenda tu valoración',
  tituloLista: 'Todos los paquetes',
  subtituloLista: 'HIFU 4D y tratamientos faciales, por número de sesiones',
}

export function PreciosHifu(p: PropsPreciosHifu) {
  const destacado = HIFU_PROTOCOLOS.find((x) => x.destacado) ?? HIFU_PROTOCOLOS[0]
  if (!destacado) return null
  const grupos = agruparPorLinea(HIFU_PROTOCOLOS.filter((x) => x !== destacado))

  return (
    <section id="precios" className="scroll-anchor mt-20 sm:mt-28">
      <SectionHeading>{p.titulo}</SectionHeading>
      <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{p.texto}</p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-8">
        <article className="rounded-2xl bg-blush-100 p-6 sm:p-8">
          <h3 className="text-2xl text-ink">{destacado.nombre}</h3>
          <p className="mt-1 text-[15px] text-blush-900/80">{destacado.incluye[0] ?? destacado.duracion}. El más popular.</p>

          <p className="mt-6 text-[3rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {formatRango(destacado.precioDesde, destacado.precioHasta)}
          </p>
          {resumenPublico(destacado.resumen) && (
            <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-blush-900/85">{destacado.resumen}</p>
          )}

          <AgendarCTA context={contextoPaquete(destacado)} className="mt-8 w-full sm:w-auto">
            {p.boton}
          </AgendarCTA>
        </article>

        <div className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
          <h3 className="text-2xl text-ink">{p.tituloLista}</h3>
          <p className="mt-1 text-[15px] text-neutral-600">{p.subtituloLista}</p>

          <div className="mt-2">
            {grupos.map((grupo) => (
              <div key={grupo.linea} className="mt-6">
                <h4 className="text-[17px] font-semibold text-ink">{grupo.linea}</h4>
                <ul className="mt-1 divide-y divide-black/[0.08] border-t border-black/[0.08]">
                  {grupo.paquetes.map((paquete) => {
                    const resumen = resumenPublico(paquete.resumen)
                    return (
                      <li key={paquete.slug} className="flex items-center gap-4 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[17px] text-ink">{paquete.duracion}</p>
                          {resumen && <p className="text-[14px] leading-snug text-neutral-600">{resumen}</p>}
                        </div>
                        <p className="text-right text-[17px] font-semibold text-ink tabular-nums">
                          {formatRango(paquete.precioDesde, paquete.precioHasta)}
                        </p>
                        <AgendarCTA variant="link" context={contextoPaquete(paquete)}>
                          Agendar
                        </AgendarCTA>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Texto con video a un lado (p. ej. "¿Te reconoces en esto?" de HIFU)        */
/* -------------------------------------------------------------------------- */

export interface PropsTextoVideo extends PropsEditor {
  titulo: TextoEditable
  texto: TextoEditable
  video: string
  poster: string
}

export const DEFECTO_TEXTO_VIDEO: PropsTextoVideo = {
  titulo: '¿Te reconoces en esto?',
  texto:
    'Muchas de nuestras clientas llegan notando lo mismo: pérdida de firmeza, un poco de papada, un rostro que ya no se ve tan definido como antes. No buscan un cambio drástico: buscan una solución natural, progresiva y segura, que respete su rostro en vez de transformarlo.',
  video: HIFU_VIDEO_REFERENCIA_1,
  poster: HIFU_VIDEO_REFERENCIA_1_POSTER,
}

export function TextoVideo({ titulo, texto, video, poster }: PropsTextoVideo) {
  return (
    <section className="mt-20 grid gap-10 sm:mt-28 md:grid-cols-[1fr_360px] md:items-center lg:gap-16">
      <div>
        <SectionHeading>{titulo}</SectionHeading>
        <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-neutral-700">{texto}</p>
      </div>
      {video && <VideoAccent src={video} poster={poster || undefined} className="aspect-[4/3] w-full md:aspect-[4/5]" />}
    </section>
  )
}
