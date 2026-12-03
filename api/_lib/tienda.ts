/*
 * Reglas de la tienda del lado del servidor.
 *
 * El catálogo (precios, anticipo, regalos, sucursales) se lee de
 * /tienda/catalogo.json de ESTE deploy, que escribe el prerender a partir de
 * src/lib/tienda.ts. Así el servidor cobra exactamente los precios publicados
 * y nunca los que manda el navegador. La cuenta es la misma de
 * `calcularPedido` en src/lib/tienda.ts: si cambia una regla, cambia en los
 * dos lados.
 */
import { createHmac, randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export interface Catalogo {
  activa: boolean
  /** Ausente en catálogos viejos: se toma como apagado. */
  permitirAnticipo?: boolean
  anticipo: number
  msiMaximo: number
  vigenciaMeses: number
  maxZonas: number
  regalo: { activo: boolean; zonas: { slug: string; nombre: string; valor: number }[] }
  productos: { slug: string; nombre: string; precio: number; opciones?: { slug: string; nombre: string }[] }[]
  sucursales: { slug: string; nombre: string }[]
}

let cache: { url: string; datos: Catalogo; hasta: number } | null = null

/*
 * Primero se lee el archivo que dejó el build en este mismo deploy
 * (vercel.json lo incluye en las funciones de la tienda con `includeFiles`).
 * Pedirlo por web a la propia página es el respaldo: en previews con
 * Deployment Protection esa petición rebota sin el bypass.
 */
export async function leerCatalogo(origen: string): Promise<Catalogo> {
  const url = `${origen}/tienda/catalogo.json`
  if (cache && cache.hasta > Date.now()) return cache.datos
  let datos: Catalogo | null = null
  try {
    datos = JSON.parse(await readFile(join(process.cwd(), 'dist', 'tienda', 'catalogo.json'), 'utf8')) as Catalogo
  } catch {
    const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
    const r = await fetch(url, { cache: 'no-store', headers: bypass ? { 'x-vercel-protection-bypass': bypass } : {} })
    if (!r.ok) throw new Error(`No se pudo leer el catálogo (${r.status}).`)
    datos = (await r.json()) as Catalogo
  }
  cache = { url, datos, hasta: Date.now() + 5 * 60 * 1000 }
  return datos
}

export interface Solicitud {
  items: { slug: string; opcion?: string }[]
  regalo: string | null
  sucursal: string
  modalidad: 'completo' | 'anticipo'
  cliente: { nombre: string; telefono: string; correo: string }
  acepta: boolean
  empresa?: string
}

export interface PedidoValidado {
  lineas: { slug: string; nombre: string; precio: number }[]
  total: number
  cobrarHoy: number
  restante: number
  regalo: { slug: string; nombre: string } | null
  sucursal: { slug: string; nombre: string }
  modalidad: 'completo' | 'anticipo'
  cliente: { nombre: string; telefono: string; correo: string }
}

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Devuelve el pedido validado o un mensaje de error para la clienta. */
export function validar(cuerpo: unknown, cat: Catalogo): PedidoValidado | string {
  const s = (cuerpo ?? {}) as Partial<Solicitud>
  if (!Array.isArray(s.items) || s.items.length === 0) return 'Tu carrito está vacío.'
  if (s.items.length > cat.maxZonas) return `Puedes comprar hasta ${cat.maxZonas} zonas por pedido.`

  const vistos = new Set<string>()
  const lineas: PedidoValidado['lineas'] = []
  for (const item of s.items) {
    const p = cat.productos.find((x) => x.slug === item?.slug)
    if (!p) return 'Una de las zonas ya no está disponible en línea. Recarga la página.'
    const op = p.opciones?.find((o) => o.slug === item.opcion)
    if (p.opciones && !op) return `Elige la mitad de ${p.nombre}.`
    const clave = `${p.slug}:${op?.slug ?? ''}`
    if (vistos.has(clave)) continue
    vistos.add(clave)
    lineas.push({ slug: p.slug, nombre: op ? `${p.nombre} (${op.nombre.toLowerCase()})` : p.nombre, precio: p.precio })
  }

  const sucursal = cat.sucursales.find((x) => x.slug === s.sucursal)
  if (!sucursal) return 'Elige tu sucursal.'
  if (s.modalidad === 'anticipo' && cat.permitirAnticipo !== true) return 'En línea solo se puede pagar el paquete completo. Recarga la página.'
  const modalidad = s.modalidad === 'anticipo' ? 'anticipo' : 'completo'

  const enCarrito = new Set(lineas.map((l) => l.slug))
  const opcionesRegalo = cat.regalo.activo ? cat.regalo.zonas.filter((z) => !enCarrito.has(z.slug)) : []
  let regalo: PedidoValidado['regalo'] = null
  if (opcionesRegalo.length > 0) {
    const r = opcionesRegalo.find((z) => z.slug === s.regalo)
    if (!r) return 'Elige tu zona de regalo.'
    regalo = { slug: r.slug, nombre: r.nombre }
  }

  const nombre = texto(s.cliente?.nombre, 80)
  const telefono = texto(s.cliente?.telefono, 20).replace(/\D/g, '')
  const correo = texto(s.cliente?.correo, 120)
  if (nombre.length < 3) return 'Escribe tu nombre completo.'
  if (telefono.length !== 10) return 'Tu celular debe tener 10 dígitos.'
  if (!/^\S+@\S+\.\S+$/.test(correo)) return 'Revisa tu correo.'
  if (s.acepta !== true) return 'Acepta los términos para continuar.'

  const total = lineas.reduce((t, l) => t + l.precio, 0)
  const cobrarHoy = modalidad === 'anticipo' ? Math.min(cat.anticipo, total) : total
  return {
    lineas,
    total,
    cobrarHoy,
    restante: total - cobrarHoy,
    regalo,
    sucursal,
    modalidad,
    cliente: { nombre, telefono, correo },
  }
}

/** CIRE-XXXXXX: corto para dictarlo por WhatsApp, sin 0/O ni 1/I. */
export function nuevoFolio(): string {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = randomBytes(6)
  return `CIRE-${Array.from(bytes, (b) => letras[b % letras.length]).join('')}`
}

/**
 * Aviso de venta al equipo. Por ahora queda en los logs de Vercel con un
 * prefijo fácil de buscar ("[venta]"). Pendiente: mandarlo por WhatsApp o
 * correo y guardarlo en la tabla de ventas.
 */
export async function avisarVenta(datos: Record<string, unknown>): Promise<void> {
  console.log('[venta]', JSON.stringify(datos))
}

/*
 * Enlace a la agenda después de pagar (dic/26). La agenda (cire-sistema,
 * función agenda-publica) acepta nombre, celular y folio en la URL para
 * llenar los datos. Para crear la cita como PAGADA (💰, sin pedir anticipo)
 * exige además una firma HMAC con el secreto compartido TIENDA_AGENDA_SECRET,
 * que solo se genera aquí después de confirmar el pago con Mercado Pago.
 * El mensaje firmado es `folio|celular|sucursal|vence|zonas|regalo|total|pago`
 * (el resumen de la venta va firmado para que nadie lo altere en el enlace); la
 * agenda arma el mismo y compara.
 */
const SUCURSAL_AGENDA: Record<string, string> = {
  polanco: 'polanco',
  'del-valle': 'valle',
  coapa: 'coapa',
  oriente: 'oriente',
  metepec: 'metepec',
}

export function slugAgenda(sucursal: string): string | null {
  return SUCURSAL_AGENDA[sucursal] ?? null
}

export interface ResumenVenta {
  /** "Bikini Sexy ($2,500), Axilas ($1,750)" */
  zonas: string
  regalo: string
  /** "$2,500" */
  total: string
  /** "Tarjeta de crédito · 6 MSI" */
  pago: string
}

export function firmarAgenda(
  folio: string,
  telefono: string,
  sucursalAgenda: string,
  venta: ResumenVenta,
): { vence: number; firma: string } | null {
  const secreto = process.env.TIENDA_AGENDA_SECRET?.trim()
  if (!secreto) return null
  const vence = Math.floor(Date.now() / 1000) + 60 * 24 * 3600 // 60 días para agendar
  const mensaje = [folio, telefono, sucursalAgenda, vence, venta.zonas, venta.regalo, venta.total, venta.pago].join('|')
  const firma = createHmac('sha256', secreto).update(mensaje).digest('hex')
  return { vence, firma }
}

const METODO: Record<string, string> = {
  credit_card: 'Tarjeta de crédito',
  debit_card: 'Tarjeta de débito',
  prepaid_card: 'Tarjeta prepago',
  ticket: 'OXXO / efectivo',
  bank_transfer: 'Transferencia',
  account_money: 'Saldo de Mercado Pago',
}

/** "Tarjeta de crédito · 6 MSI" a partir del pago de Mercado Pago. */
export function formaDePago(tipo: string, cuotas: number): string {
  const metodo = METODO[tipo] ?? 'Mercado Pago'
  return cuotas > 1 ? `${metodo} · ${cuotas} MSI` : metodo
}

export function pesos(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`
}
