/*
 * Tienda en línea: catálogo, cuentas y carrito.
 *
 * - El catálogo sale de los mismos datos que pintan las páginas (ZONAS,
 *   NIVELES_BIKINI y la promo vigente vía `precioZona`). Al compilar, el
 *   prerender lo escribe en /tienda/catalogo.json y la API cobra con ESE
 *   archivo: el monto nunca se toma de lo que manda el navegador.
 * - `calcularPedido` es la misma cuenta que repite api/_lib/tienda.ts. Si
 *   cambia una regla (anticipo, regalo), cambia en los dos lados.
 * - El carrito vive en localStorage de este navegador.
 */
import { useSyncExternalStore } from 'react'
import { NIVELES_BIKINI, ZONAS } from '../data/precios'
import { SUCURSALES } from '../data/sucursales'
import { TIENDA } from '../data/tienda'
import { precioZona } from './precios'
import { AGENDAR_URL, slugAgenda } from './site'

/* -------------------------------------------------------------------------- */
/* Catálogo                                                                   */
/* -------------------------------------------------------------------------- */

export interface ProductoTienda {
  slug: string
  nombre: string
  /** Precio vigente hoy del paquete. */
  precio: number
  /** Precio regular, solo si hoy hay uno de temporada más bajo. */
  tachado: number | null
  sesiones: number
  opciones?: { slug: string; nombre: string }[]
  /** Para los filtros del catálogo. */
  grupo: GrupoTienda
  /** Qué cubre (solo bikini lo trae hoy). */
  cobertura?: string
}

export type GrupoTienda = 'rostro' | 'torso' | 'piernas' | 'bikini'

export const GRUPOS: { slug: GrupoTienda; nombre: string }[] = [
  { slug: 'bikini', nombre: 'Bikini' },
  { slug: 'rostro', nombre: 'Rostro' },
  { slug: 'torso', nombre: 'Brazos y torso' },
  { slug: 'piernas', nombre: 'Piernas' },
]

const ROSTRO = new Set(['rostro-completo', 'medio-rostro', 'bigote'])
const PIERNAS = new Set(['piernas-completas', 'medias-piernas', 'pies', 'gluteos'])

function grupoDe(slug: string): GrupoTienda {
  if (slug.startsWith('bikini')) return 'bikini'
  if (ROSTRO.has(slug)) return 'rostro'
  if (PIERNAS.has(slug)) return 'piernas'
  return 'torso'
}

/** Ruta de la foto (zonas/…) para una zona y, si aplica, su mitad. */
export function fotoProducto(slug: string, opcion?: string): string {
  if (slug.startsWith('bikini')) return 'zonas/bikini.jpg'
  if (slug === 'medias-piernas') return `zonas/medias-piernas-${opcion ?? 'arriba'}.jpg`
  return `zonas/${slug}.jpg`
}

export interface CatalogoTienda {
  generado: string
  activa: boolean
  permitirAnticipo: boolean
  anticipo: number
  msiMaximo: number
  vigenciaMeses: number
  maxZonas: number
  regalo: { activo: boolean; titulo: string; detalle: string; zonas: { slug: string; nombre: string; valor: number }[] }
  productos: ProductoTienda[]
  sucursales: { slug: string; nombre: string }[]
}

function productos(): ProductoTienda[] {
  const lista: ProductoTienda[] = []
  for (const z of [...ZONAS, ...NIVELES_BIKINI]) {
    const { vigente, tachado } = precioZona(z.slug)
    if (vigente === null) continue // sin precio cargado no se vende en línea
    lista.push({
      slug: z.slug,
      nombre: z.nombre,
      precio: vigente,
      tachado,
      sesiones: z.sesiones ?? 8,
      grupo: grupoDe(z.slug),
      ...('opciones' in z && z.opciones ? { opciones: z.opciones } : {}),
      ...('cobertura' in z && z.cobertura ? { cobertura: z.cobertura } : {}),
    })
  }
  return lista
}

/*
 * Orden del catálogo: primero lo que más se vende en línea (bikini, axilas,
 * rostro chico), después el resto en el orden del tarifario.
 */
const PRIMERO = ['bikini-basico', 'bikini-sexy', 'bikini-french', 'bikini-brazilian', 'axilas', 'bigote', 'medio-rostro', 'rostro-completo']

function ordenar(lista: ProductoTienda[]): ProductoTienda[] {
  const pos = (slug: string) => {
    const i = PRIMERO.indexOf(slug)
    return i === -1 ? PRIMERO.length : i
  }
  return lista.map((p, i) => ({ p, i })).sort((a, b) => pos(a.p.slug) - pos(b.p.slug) || a.i - b.i).map((x) => x.p)
}

export function catalogoTienda(): CatalogoTienda {
  const prods = ordenar(productos())
  return {
    generado: new Date().toISOString(),
    activa: TIENDA.activa,
    permitirAnticipo: TIENDA.permitirAnticipo,
    anticipo: TIENDA.anticipo,
    msiMaximo: TIENDA.msiMaximo,
    vigenciaMeses: TIENDA.vigenciaMeses,
    maxZonas: TIENDA.maxZonas,
    regalo: {
      activo: TIENDA.regalo.activo,
      titulo: TIENDA.regalo.titulo,
      detalle: TIENDA.regalo.detalle,
      zonas: TIENDA.regalo.zonas.flatMap((slug) => {
        const p = prods.find((x) => x.slug === slug)
        return p ? [{ slug, nombre: p.nombre, valor: p.precio }] : []
      }),
    },
    productos: prods,
    sucursales: SUCURSALES.map((s) => ({ slug: s.slug, nombre: s.nombre })),
  }
}

export const CATALOGO = catalogoTienda()

export function producto(slug: string): ProductoTienda | undefined {
  return CATALOGO.productos.find((p) => p.slug === slug)
}

/* -------------------------------------------------------------------------- */
/* Cuentas                                                                    */
/* -------------------------------------------------------------------------- */

export type Modalidad = 'completo' | 'anticipo'

export interface ItemCarrito {
  slug: string
  /** Mitad elegida (Medias Piernas: arriba/abajo). */
  opcion?: string
}

export interface Pedido {
  lineas: { slug: string; nombre: string; precio: number }[]
  total: number
  /** Lo que se cobra hoy en línea. */
  cobrarHoy: number
  /** Lo que queda por pagar en sucursal. */
  restante: number
  regalo: { slug: string; nombre: string; valor: number } | null
}

export function nombreItem(item: ItemCarrito, cat: CatalogoTienda = CATALOGO): string {
  const p = cat.productos.find((x) => x.slug === item.slug)
  if (!p) return item.slug
  const op = p.opciones?.find((o) => o.slug === item.opcion)
  return op ? `${p.nombre} (${op.nombre.toLowerCase()})` : p.nombre
}

export function calcularPedido(
  items: ItemCarrito[],
  modalidad: Modalidad,
  regaloSlug: string | null,
  cat: CatalogoTienda = CATALOGO,
): Pedido {
  const lineas = items.flatMap((item) => {
    const p = cat.productos.find((x) => x.slug === item.slug)
    return p ? [{ slug: item.slug, nombre: nombreItem(item, cat), precio: p.precio }] : []
  })
  const total = lineas.reduce((s, l) => s + l.precio, 0)
  const cobrarHoy = modalidad === 'anticipo' && cat.permitirAnticipo ? Math.min(cat.anticipo, total) : total
  const enCarrito = new Set(items.map((i) => i.slug))
  const regalo =
    cat.regalo.activo && lineas.length > 0 && regaloSlug && !enCarrito.has(regaloSlug)
      ? (cat.regalo.zonas.find((z) => z.slug === regaloSlug) ?? null)
      : null
  return { lineas, total, cobrarHoy, restante: total - cobrarHoy, regalo }
}

/* -------------------------------------------------------------------------- */
/* Carrito (localStorage)                                                     */
/* -------------------------------------------------------------------------- */

export interface Carrito {
  items: ItemCarrito[]
  regalo: string | null
  sucursal: string | null
  modalidad: Modalidad
}

const CLAVE = 'cire_carrito'
const VACIO: Carrito = { items: [], regalo: null, sucursal: null, modalidad: 'completo' }

let actual: Carrito = VACIO
let cargado = false
const oyentes = new Set<() => void>()

function cargar(): Carrito {
  if (cargado || typeof window === 'undefined') return actual
  cargado = true
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Carrito> | null
    if (crudo && Array.isArray(crudo.items)) {
      actual = {
        items: crudo.items.filter((i) => producto(i.slug)),
        regalo: typeof crudo.regalo === 'string' ? crudo.regalo : null,
        sucursal: typeof crudo.sucursal === 'string' ? crudo.sucursal : null,
        modalidad: crudo.modalidad === 'anticipo' && CATALOGO.permitirAnticipo ? 'anticipo' : 'completo',
      }
    }
  } catch {
    /* sin almacenamiento: el carrito vive solo en memoria */
  }
  return actual
}

function guardar(siguiente: Carrito) {
  actual = siguiente
  try {
    localStorage.setItem(CLAVE, JSON.stringify(siguiente))
  } catch {
    /* sin almacenamiento */
  }
  oyentes.forEach((fn) => fn())
}

export const carrito = {
  leer: cargar,
  agregar(item: ItemCarrito) {
    const c = cargar()
    const existe = c.items.some((i) => i.slug === item.slug && i.opcion === item.opcion)
    if (existe || c.items.length >= CATALOGO.maxZonas) return
    // Si la zona era el regalo elegido, deja de serlo.
    guardar({ ...c, items: [...c.items, item], regalo: c.regalo === item.slug ? null : c.regalo })
  },
  quitar(index: number) {
    const c = cargar()
    guardar({ ...c, items: c.items.filter((_, i) => i !== index) })
  },
  cambiarOpcion(index: number, opcion: string) {
    const c = cargar()
    guardar({ ...c, items: c.items.map((item, i) => (i === index ? { ...item, opcion } : item)) })
  },
  actualizar(cambios: Partial<Carrito>) {
    guardar({ ...cargar(), ...cambios })
  },
  vaciar() {
    guardar({ ...VACIO, sucursal: cargar().sucursal })
  },
}

function suscribir(fn: () => void) {
  oyentes.add(fn)
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return
    cargado = false
    cargar()
    fn()
  }
  window.addEventListener('storage', alCambiarOtraPestana)
  return () => {
    oyentes.delete(fn)
    window.removeEventListener('storage', alCambiarOtraPestana)
  }
}

export function useCarrito(): Carrito {
  return useSyncExternalStore(suscribir, cargar, () => VACIO)
}

/* -------------------------------------------------------------------------- */
/* ¿Se ve la tienda?                                                          */
/* -------------------------------------------------------------------------- */

const CLAVE_VISTA = 'cire_tienda_vista'

/**
 * La tienda se ve si está activa en el portal o si este navegador entró con
 * `?tienda=1` (vista previa del equipo). En el prerender siempre es `false`:
 * el HTML público no trae botones de compra mientras la tienda esté apagada.
 */
function tiendaVisible(): boolean {
  if (CATALOGO.activa) return true
  if (typeof window === 'undefined') return false
  try {
    const q = new URLSearchParams(window.location.search).get('tienda')
    if (q === '1') localStorage.setItem(CLAVE_VISTA, '1')
    if (q === '0') localStorage.removeItem(CLAVE_VISTA)
    return localStorage.getItem(CLAVE_VISTA) === '1'
  } catch {
    return false
  }
}

const sinCambios = () => () => {}

export function useTiendaVisible(): boolean {
  return useSyncExternalStore(sinCambios, tiendaVisible, () => CATALOGO.activa)
}

/* -------------------------------------------------------------------------- */
/* Última compra (para la pantalla de confirmación)                           */
/* -------------------------------------------------------------------------- */

export interface UltimaCompra {
  folio: string
  pedido: Pedido
  items: ItemCarrito[]
  correo: string
  telefono: string
  sucursal: string
  modalidad: Modalidad
  nombre: string
  demo: boolean
  /** Modo de prueba: enlace a la agenda firmado por el servidor (ver api/tienda/checkout.ts). */
  agenda?: DatosAgenda
}

const CLAVE_ULTIMA = 'cire_ultima_compra'

export function guardarUltimaCompra(compra: UltimaCompra) {
  try {
    localStorage.setItem(CLAVE_ULTIMA, JSON.stringify(compra))
  } catch {
    /* sin almacenamiento */
  }
}

export function leerUltimaCompra(folio: string | null): UltimaCompra | null {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE_ULTIMA) ?? 'null') as UltimaCompra | null
    return c && (!folio || c.folio === folio) ? c : null
  } catch {
    return null
  }
}

export function nombreSucursalTienda(slug: string): string {
  return CATALOGO.sucursales.find((s) => s.slug === slug)?.nombre ?? slug
}

/* -------------------------------------------------------------------------- */
/* Carrito lateral (abierto / cerrado)                                        */
/* -------------------------------------------------------------------------- */

let cajonAbierto = false
const oyentesCajon = new Set<() => void>()

export const cajon = {
  abrir() {
    cajonAbierto = true
    oyentesCajon.forEach((fn) => fn())
  },
  cerrar() {
    cajonAbierto = false
    oyentesCajon.forEach((fn) => fn())
  },
}

export function useCajonAbierto(): boolean {
  return useSyncExternalStore(
    (fn) => {
      oyentesCajon.add(fn)
      return () => oyentesCajon.delete(fn)
    },
    () => cajonAbierto,
    () => false,
  )
}

/* -------------------------------------------------------------------------- */
/* Agendar después de comprar                                                  */
/* -------------------------------------------------------------------------- */

export interface DatosAgenda {
  /** Slug de la sucursal en la agenda (`valle`, no `del-valle`). */
  sucursal: string
  nombre: string
  telefono: string
  /** Lo que compró, con precio: "Bikini Sexy ($2,500)". */
  zonas: string
  regalo?: string
  /** Total cobrado: "$2,500". */
  total?: string
  /** Forma de pago: "Tarjeta de crédito · 6 MSI". */
  pago?: string
  /** Firma del servidor: con ella la agenda crea la cita como pagada. */
  vence?: number
  firma?: string
}

/**
 * /agendar/<sucursal> de cire-sistema con los datos de la compra, para que
 * la clienta solo elija día y hora. Sin firma, la agenda llena los datos pero
 * trata la cita como una reserva normal (con anticipo).
 */
export function urlAgendaCompra(folio: string, d: DatosAgenda): string {
  const q = new URLSearchParams({ nombre: d.nombre, tel: d.telefono, zonas: d.zonas, folio })
  // La agenda firma con estos cuatro aunque vayan vacíos: se mandan siempre.
  q.set('regalo', d.regalo ?? '')
  q.set('total', d.total ?? '')
  q.set('pago', d.pago ?? '')
  if (d.vence && d.firma) {
    q.set('vence', String(d.vence))
    q.set('firma', d.firma)
  }
  return `${AGENDAR_URL}/${d.sucursal}?${q.toString()}`
}

/** Datos para la agenda armados en el navegador (modo demostración: sin firma). */
export function datosAgendaLocales(c: UltimaCompra): DatosAgenda | null {
  const sucursal = slugAgenda(c.sucursal)
  if (!sucursal) return null
  return {
    sucursal,
    nombre: c.nombre,
    telefono: c.telefono,
    zonas: c.pedido.lineas.map((l) => `${l.nombre} ($${l.precio.toLocaleString('en-US')})`).join(', '),
    regalo: c.pedido.regalo?.nombre,
    total: `$${c.pedido.cobrarHoy.toLocaleString('en-US')}`,
    pago: c.demo ? 'Demostración (sin cobro)' : 'Mercado Pago',
  }
}
