import { upload } from '@vercel/blob/client'

export interface Usuario {
  usuario: string
  nombre: string
}

export type Contenido = Record<string, unknown>

export interface EstadoContenido {
  id: string | null
  contenido: Contenido
  guardadoEn: string | null
  guardadoPor: string | null
  publicadoEn: string | null
  publicadoPor: string | null
  pendiente: boolean
}

export interface Version {
  id: string
  publicadoEn: string
  autor: string
}

export interface Medio {
  url: string
  nombre: string
  tamano: number
  subidoEn: string
}

export class ErrorApi extends Error {
  status: number
  constructor(mensaje: string, status: number) {
    super(mensaje)
    this.status = status
  }
}

async function llamar<T>(ruta: string, metodo = 'GET', cuerpo?: unknown): Promise<T> {
  let r: Response
  try {
    r = await fetch(`/api/cms/${ruta}`, {
      method: metodo,
      headers: cuerpo === undefined ? {} : { 'content-type': 'application/json' },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      credentials: 'same-origin',
    })
  } catch {
    throw new ErrorApi('No hay conexión. Revisa tu internet y vuelve a intentar.', 0)
  }
  const datos = await r.json().catch(() => ({}))
  if (!r.ok) throw new ErrorApi(datos.error ?? 'Algo salió mal. Vuelve a intentar.', r.status)
  return datos as T
}

export const api = {
  sesion: () => llamar<{ usuario: Usuario }>('sesion'),
  login: (usuario: string, contrasena: string) => llamar<{ usuario: Usuario }>('login', 'POST', { usuario, contrasena }),
  logout: () => llamar('logout', 'POST', {}),
  contenido: () => llamar<EstadoContenido>('contenido'),
  guardar: (contenido: Contenido, base: string | null) =>
    llamar<{ id: string; guardadoEn: string }>('contenido', 'PUT', { contenido, base }),
  publicar: (base: string | null) =>
    llamar<{ publicadoEn: string; deploy: 'ok' | 'sin-hook' | 'error' }>('publicar', 'POST', { base }),
  versiones: () => llamar<{ versiones: Version[] }>('versiones'),
  restaurar: (id: string) => llamar<{ id: string; guardadoEn: string; contenido: Contenido }>('versiones', 'POST', { id }),
  medios: () => llamar<{ medios: Medio[] }>('medios'),
  borrarMedio: (url: string) => llamar('medios', 'DELETE', { url }),
  subir: async (original: File, alAvanzar: (pct: number) => void) => {
    const archivo = await optimizarFoto(original)
    const limpio = archivo.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, '-')
    return upload(`medios/${limpio}`, archivo, {
      access: 'public',
      handleUploadUrl: '/api/cms/subir',
      multipart: archivo.size > 20 * 1024 * 1024,
      onUploadProgress: (e) => alAvanzar(e.percentage),
    })
  },
}

/*
 * Una foto directa del celular pesa 3 a 8 MB y 4000 px o más: así haría lento
 * el sitio. Antes de subirla se reduce a 2400 px como máximo y se pasa a WebP
 * (calidad 0.85), que se ve igual y pesa una fracción. SVG, GIF y videos van
 * tal cual. Si el navegador no puede procesarla, se sube la original.
 */
const LADO_MAXIMO = 2400

async function optimizarFoto(archivo: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(archivo.type)) return archivo
  try {
    const imagen = await createImageBitmap(archivo)
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
    if (escala === 1 && archivo.size < 600 * 1024) return archivo
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.round(imagen.width * escala)
    lienzo.height = Math.round(imagen.height * escala)
    lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/webp', 0.85))
    if (!blob || blob.size >= archivo.size) return archivo
    return new File([blob], archivo.name.replace(/\.[a-z0-9]+$/i, '') + '.webp', { type: 'image/webp' })
  } catch {
    return archivo
  }
}

export function fechaLegible(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('es-MX', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Mexico_City',
  })
}
